import { Request, Response } from "express";
import { AppDataSource } from "../../database/data-source";
import { User } from "./user.entity";
import { hash } from "bcryptjs";
import { getUserFromToken } from "../../utils/getUserFromToken";

export class UserController {
    
    // Create (Cadastro) - Aberto
    async create(req: Request, res: Response) {
        try {
            const { name, email, password } = req.body;
            const repo = AppDataSource.getRepository(User);

            if (await repo.findOneBy({ email })) {
                return res.status(400).json({ error: "User already exists" });
            }

            const passwordHash = await hash(password, 8);
            const user = repo.create({ name, email, password: passwordHash });
            await repo.save(user);

            return res.status(201).json({ id: user.id, name: user.name, email: user.email });
        } catch (error) {
            return res.status(500).json({ error: "Server error" });
        }
    }

    // Show (Ver Perfil Logado)
    async show(req: Request, res: Response) {
        const { id } = getUserFromToken(req.headers.authorization);
        const repo = AppDataSource.getRepository(User);
        const user = await repo.findOneBy({ id });
        return res.json(user);
    }

    // Update (Atualizar Próprio Perfil)
    async update(req: Request, res: Response) {
        const { id } = getUserFromToken(req.headers.authorization);
        const { name, password } = req.body;
        
        const repo = AppDataSource.getRepository(User);
        const user = await repo.findOneBy({ id });

        if (!user) return res.status(404).json({ error: "User not found" });

        if (name) user.name = name;
        if (password) user.password = await hash(password, 8);

        await repo.save(user);
        return res.json({ id: user.id, name: user.name, msg: "Updated" });
    }

    // Delete (Deletar Própria Conta)
    async delete(req: Request, res: Response) {
        const { id } = getUserFromToken(req.headers.authorization);
        const repo = AppDataSource.getRepository(User);
        await repo.delete(id);
        return res.status(204).send();
    }
}