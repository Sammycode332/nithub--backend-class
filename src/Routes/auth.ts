import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { env } from "../config/env";
import { User } from "../models/user";
import { isAuthorized } from "../middlewares/authentication";

const router = Router();

// Never send the password hash back to the client
function publicUser(user: any) {
    const { password, ...rest } = user.toJSON();
    return rest;
}

function signToken(user: any) {
    return jwt.sign(
        { id: user.get("id"), role: user.get("role") },
        env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
    );
}

// POST /auth/register  { firstName, lastName, email, password }
router.post("/register", async (req: Request, res: Response) => {
    const { firstName, lastName, email, password } = req.body ?? {};

    if (!firstName || !lastName || !email || !password) {
        res.status(400).json({ message: "firstName, lastName, email and password are required" });
        return;
    }
    if (typeof password !== "string" || password.length < 6) {
        res.status(400).json({ message: "Password must be at least 6 characters" });
        return;
    }

    try {
        const normalizedEmail = String(email).trim().toLowerCase();
        const existing = await User.findOne({ where: { email: normalizedEmail } });
        if (existing) {
            res.status(409).json({ message: "A user with this email already exists" });
            return;
        }

        // role is not taken from the request, so nobody can sign themselves up as admin
        const user = await User.create({
            firstName,
            lastName,
            email: normalizedEmail,
            password: await bcrypt.hash(password, 10),
        });

        res.status(201).json({ message: "User registered", token: signToken(user), user: publicUser(user) });
    } catch (error: any) {
        if (error.name === "SequelizeValidationError") {
            res.status(400).json({ message: "Invalid user data", errors: error.errors?.map((e: any) => e.message) });
            return;
        }
        console.error(error);
        res.status(500).json({ message: "Error registering user" });
    }
});

// POST /auth/login  { email, password }
router.post("/login", async (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
        res.status(400).json({ message: "email and password are required" });
        return;
    }

    try {
        const user = await User.findOne({ where: { email: String(email).trim().toLowerCase() } });
        const ok = user && (await bcrypt.compare(String(password), user.get("password") as string));

        if (!user || !ok) {
            res.status(401).json({ message: "Invalid email or password" });
            return;
        }

        res.json({ token: signToken(user), user: publicUser(user) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error logging in" });
    }
});

// GET /auth/me  (needs token) -> the logged-in user
router.get("/me", isAuthorized, async (req: Request, res: Response) => {
    const user = await User.findByPk(req.user!.id);
    if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
    }
    res.json({ user: publicUser(user) });
});

export default router;
