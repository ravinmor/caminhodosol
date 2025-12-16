import { Request, Response } from "express";
import { AppDataSource } from "../../database/data-source";
import { Content } from "./content.entity";
import { getUserFromToken } from "../../utils/getUserFromToken";
import { Comment } from "../comment/comment.entity";
import { ContentComment } from "../content-comment/content-comment.entity";

export class ContentController {
    
    // [ADMIN] Create
    async create(req: Request, res: Response) {
        const repo = AppDataSource.getRepository(Content);
        const content = repo.create(req.body);
        await repo.save(content);
        return res.status(201).json(content);
    }

    // [ADMIN] Update
    async update(req: Request, res: Response) {
        const { id } = req.params;
        const repo = AppDataSource.getRepository(Content);
        const content = await repo.findOneBy({ id });
        if (!content) return res.status(404).json({ error: "Not found" });
        
        repo.merge(content, req.body);
        await repo.save(content);
        return res.json(content);
    }

    // [ADMIN] Delete
    async delete(req: Request, res: Response) {
        const { id } = req.params;
        const repo = AppDataSource.getRepository(Content);
        await repo.delete(id);
        return res.status(204).send();
    }

    // [USER] Index
    async index(req: Request, res: Response) {
        const repo = AppDataSource.getRepository(Content);
        const contents = await repo.find({ order: { createdAt: "DESC" } });
        return res.json(contents);
    }

    // [USER] Show + Comments
    async show(req: Request, res: Response) {
        const { id } = req.params;
        const repo = AppDataSource.getRepository(Content);
        
        // Agora buscamos a relação correta 'comments' que definimos no passo 2
        const content = await repo.findOne({
            where: { id },
            relations: ["comments", "comments.user"] 
        });
        return res.json(content);
    }

    async addComment(req: Request, res: Response) {
        const { id } = req.params; 
        const { text } = req.body;
        const { id: userId } = getUserFromToken(req.headers.authorization); 

        const contentRepo = AppDataSource.getRepository(Content);
        const commentRepo = AppDataSource.getRepository(ContentComment);

        const content = await contentRepo.findOneBy({ id });
        if (!content) return res.status(404).json({ error: "Content not found" });

        const comment = commentRepo.create({
            text,
            content, 
            user: { id: userId } 
        });

        await commentRepo.save(comment);
        return res.status(201).json(comment);
    }
}