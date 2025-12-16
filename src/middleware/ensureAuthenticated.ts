import { Request, Response, NextFunction } from "express";
import { verify } from "jsonwebtoken";

export function ensureAuthenticated(req: Request, res: Response, next: NextFunction) {
    const authToken = req.headers.authorization;

    if (!authToken) {
        return res.status(401).json({ error: "Token missing" });
    }

    const [, token] = authToken.split(" ");

    try {
        // Apenas verifica a assinatura. Se falhar, cai no catch.
        verify(token, process.env.JWT_SECRET || "default_secret");
        
        return next();
    } catch (err) {
        return res.status(401).json({ error: "Token invalid" });
    }
}