import { verify } from "jsonwebtoken";

interface ITokenPayload {
    sub: string;
    role: string;
}

export function getUserFromToken(authorizationHeader: string | undefined) {
    if (!authorizationHeader) {
        throw new Error("Token missing");
    }

    const [, token] = authorizationHeader.split(" ");
    
    try {
        const decoded = verify(token, process.env.JWT_SECRET || "default_secret") as ITokenPayload;
        return { id: decoded.sub, role: decoded.role };
    } catch {
        throw new Error("Invalid token");
    }
}