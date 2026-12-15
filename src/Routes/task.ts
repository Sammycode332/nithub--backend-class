import express from "express";
import { isAuthorized } from "../middlewares/authentication";
import {
    createTask,
    getMyTasks,
    getTaskById,
    updateTask,
    deleteTask
} from "../controllers/task";

const router = express.Router()

router.post('/create', isAuthorized, createTask)
router.get('/', isAuthorized, getMyTasks)
router.get('/:id', isAuthorized, getTaskById)
router.patch('/:id', isAuthorized, updateTask)
router.delete('/:id', isAuthorized, deleteTask)

export default router
