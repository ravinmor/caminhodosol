import { Request, Response, NextFunction } from "express";
import { verify } from "jsonwebtoken";

export function ensureAdmin(req: Request, res: Response, next: NextFunction) {
    const authToken = req.headers.authorization;

    if (!authToken) {
        return res.status(401).json({ error: "Token missing" });
    }

    const [, token] = authToken.split(" ");

    try {
        const { role } = verify(token, process.env.JWT_SECRET || "default_secret") as { role: string };

        if (role !== "admin") {
            return res.status(403).json({ error: "Access denied" });
        }

        return next();
    } catch (err) {
        return res.status(401).json({ error: "Token invalid" });
    }
}