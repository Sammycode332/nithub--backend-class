import { Router, Request, Response } from "express";
import { isAuthorized, isAdmin } from "../middlewares/authentication";
import { User } from "../models/user";
import { Task } from "../models/task";

const router = Router();

// Every route below needs a valid token AND the admin role
router.use(isAuthorized, isAdmin);

// GET /admin
router.get("/", (req: Request, res: Response) => {
    res.status(200).json({ message: "access granted", user: req.user });
});

// GET /admin/users -> list all users (without passwords)
router.get("/users", async (req: Request, res: Response) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ["password"] },
            order: [["id", "ASC"]],
        });
        res.status(200).json({ count: users.length, data: users });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching users" });
    }
});

// GET /admin/tasks -> list every task in the system
router.get("/tasks", async (req: Request, res: Response) => {
    try {
        const tasks = await Task.findAll({
            order: [["dueDate", "ASC"]],
        });
        res.status(200).json({ count: tasks.length, data: tasks });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching tasks" });
    }
});

export default router;
