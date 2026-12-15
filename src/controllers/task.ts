import { Request, Response } from "express";
import { Op } from "sequelize";
import { Task } from "../models/task";
import { User } from "../models/user";
import { cache, clearUserTasksCache, userTasksKeyPrefix } from "../config/cache";

const PRIORITIES = ['High', 'Medium', 'low']
const STATUSES = ['pending', 'in-progress', 'completed', 'cancelled']

// POST /task/create — the logged-in user is the assigner
export const createTask = async (req: Request, res: Response) => {
    const userId = req.user?.id
    const { title, description, dueDate, priority, assigneeId } = req.body

    if (!title || !dueDate || !priority || !assigneeId) {
        res.status(400).json({ message: "title, dueDate, priority and assigneeId are required" })
        return
    }

    if (!PRIORITIES.includes(priority)) {
        res.status(400).json({ message: `priority must be one of: ${PRIORITIES.join(', ')}` })
        return
    }

    if (isNaN(new Date(dueDate).getTime())) {
        res.status(400).json({ message: "dueDate must be a valid date" })
        return
    }

    try {
        const assignee = await User.findByPk(assigneeId)
        if (!assignee) {
            res.status(404).json({ message: "Assignee not found" })
            return
        }

        const task = await Task.create({
            title,
            description,
            dueDate,
            priority,
            assignerID: userId,
            assigneeID: assigneeId
        })

        // Both users' task lists are now out of date
        clearUserTasksCache(userId!, Number(assigneeId))

        res.status(201).json({ message: "Task created", task })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Could not create task" })
    }
}

// GET /task — tasks the logged-in user created or was assigned
export const getMyTasks = async (req: Request, res: Response) => {
    const userId = req.user?.id

    // ?priority=High&page=1&limit=10
    const priority = req.query.priority as string | undefined
    const page = Math.max(Number(req.query.page) || 1, 1)
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100)

    if (priority !== undefined && !PRIORITIES.includes(priority)) {
        res.status(400).json({ message: `priority must be one of: ${PRIORITIES.join(', ')}` })
        return
    }

    // Different filters give different results, so each combination gets its own key
    const cacheKey = `${userTasksKeyPrefix(userId!)}${priority ?? 'all'}:${page}:${limit}`

    // 1. Try the cache first
    const cached = cache.get(cacheKey)
    if (cached) {
        res.status(200).json({ source: 'cache', ...cached })
        return
    }

    try {
        // 2. Not cached: ask the database
        const { count, rows } = await Task.findAndCountAll({
            where: {
                [Op.or]: [{ assignerID: userId }, { assigneeID: userId }],
                ...(priority && { priority })
            },
            order: [['dueDate', 'ASC']],
            limit,
            offset: (page - 1) * limit
        })

        const result = {
            page,
            limit,
            total: count,
            totalPages: Math.ceil(count / limit),
            tasks: rows.map((task) => task.toJSON())
        }

        // 3. Save it for next time
        cache.set(cacheKey, result)

        res.status(200).json({ source: 'database', ...result })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Could not fetch tasks" })
    }
}

// GET /task/:id — one task, only if you created it or it's assigned to you
export const getTaskById = async (req: Request, res: Response) => {
    const { id } = req.params
    const userId = req.user?.id

    try {
        const task = await Task.findOne({
            where: {
                task_id: id,
                [Op.or]: [{ assignerID: userId }, { assigneeID: userId }]
            }
        })

        if (!task) {
            res.status(404).json({ message: "Task not found" })
            return
        }

        res.status(200).json({ message: "Task retrieved successfully", data: task })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Could not fetch task" })
    }
}

// PATCH /task/:id — update some fields of a task you created or were assigned
export const updateTask = async (req: Request, res: Response) => {
    const { id } = req.params
    const userId = req.user?.id
    const { title, description, dueDate, priority, status, assigneeId } = req.body

    // Only copy the fields that were actually sent
    const updates: Record<string, unknown> = {}
    if (title !== undefined) updates.title = title
    if (description !== undefined) updates.description = description
    if (dueDate !== undefined) updates.dueDate = dueDate
    if (priority !== undefined) updates.priority = priority
    if (status !== undefined) updates.status = status
    if (assigneeId !== undefined) updates.assigneeID = assigneeId

    if (Object.keys(updates).length === 0) {
        res.status(400).json({ message: "Send at least one field to update" })
        return
    }

    if (priority !== undefined && !PRIORITIES.includes(priority)) {
        res.status(400).json({ message: `priority must be one of: ${PRIORITIES.join(', ')}` })
        return
    }

    if (status !== undefined && !STATUSES.includes(status)) {
        res.status(400).json({ message: `status must be one of: ${STATUSES.join(', ')}` })
        return
    }

    if (dueDate !== undefined && isNaN(new Date(dueDate).getTime())) {
        res.status(400).json({ message: "dueDate must be a valid date" })
        return
    }

    try {
        const task = await Task.findOne({
            where: {
                task_id: id,
                [Op.or]: [{ assignerID: userId }, { assigneeID: userId }]
            }
        })

        if (!task) {
            res.status(404).json({ message: "Task not found" })
            return
        }

        if (assigneeId !== undefined && !(await User.findByPk(assigneeId))) {
            res.status(404).json({ message: "Assignee not found" })
            return
        }

        const oldAssigneeId = task.get('assigneeID') as number

        await task.update(updates)

        // Clear the assigner, the old assignee and (if changed) the new assignee
        clearUserTasksCache(
            task.get('assignerID') as number,
            oldAssigneeId,
            task.get('assigneeID') as number
        )

        res.status(200).json({ message: "Task updated successfully", data: task })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Could not update task" })
    }
}

// DELETE /task/:id — only the user who created (assigned) the task can delete it
export const deleteTask = async (req: Request, res: Response) => {
    const { id } = req.params
    const userId = req.user?.id

    try {
        // Find it first so we know whose cache to clear
        const task = await Task.findOne({
            where: {
                task_id: id,
                assignerID: userId
            }
        })

        if (!task) {
            res.status(404).json({ message: "Task not found or you are not allowed to delete it" })
            return
        }

        const assigneeId = task.get('assigneeID') as number
        await task.destroy()

        clearUserTasksCache(userId!, assigneeId)

        res.status(200).json({ message: "Task deleted successfully" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Could not delete task" })
    }
}
