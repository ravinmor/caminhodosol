import { Request, Response } from "express";
import { AppDataSource } from "../../database/data-source"; // Ajuste o import do Data Source
import { User } from "../users/user.entity";
import { compare, hash } from "bcryptjs";
import { sign } from "jsonwebtoken";

export class SessionController {
    async login(req: Request, res: Response) {
        const { email, password } = req.body;


        const userRepository = AppDataSource.getRepository(User);

        const user = await userRepository.findOne({
            where: { email },
            select: ["id", "name", "email", "password", "role", "isSubscriber"] 
        });
        
        if (!user) {
            return res.status(401).json({ error: "Email or password incorrect" });
        }

        const passwordMatch = await compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ error: "Email or password incorrect" });
        }

        const token = sign(
            { 
                role: user.role,
                isSubscriber: user.isSubscriber 
            }, 
            process.env.JWT_SECRET || "default_secret",
            {
                subject: user.id,
                expiresIn: "1d"
            }
        );

        return res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                isSubscriber: user.isSubscriber,
                role: user.role
            },
            token
        });
    }
    async create(req: Request, res: Response) {
        const { name, email, password } = req.body;

        const repo = AppDataSource.getRepository(User);

        const userAlreadyExists = await repo.findOneBy({ email });
        if (userAlreadyExists) {
            return res.status(400).json({ error: "User already exists" });
        }

        const passwordHash = await hash(password, 8);

        const user = repo.create({
            name,
            email,
            password: passwordHash,
        });

        await repo.save(user);

        const userReturn = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isSubscriber: user.isSubscriber,
            createdAt: user.createdAt
        };

        return res.status(201).json(userReturn);
    }
}