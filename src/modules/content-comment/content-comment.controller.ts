import { Request, Response } from "express";
import { AppDataSource } from "../../database/data-source";
import { ContentComment } from "./content-comment.entity";
import { getUserFromToken } from "../../utils/getUserFromToken";
import { Content } from "../content/content.entity";

export class ContentController {
    
    // [ADMIN] Create
    async create(req: Request, res: Response) {
        const repo = AppDataSource.getRepository(ContentComment);
        const content = repo.create(req.body);
        await repo.save(content);
        return res.status(201).json(content);
    }

    // [ADMIN] Update
    async update(req: Request, res: Response) {
        const { id } = req.params;
        const repo = AppDataSource.getRepository(ContentComment);
        const content = await repo.findOneBy({ id });
        if (!content) return res.status(404).json({ error: "Not found" });
        
        repo.merge(content, req.body);
        await repo.save(content);
        return res.json(content);
    }

    // [ADMIN] Delete
    async delete(req: Request, res: Response) {
        const { id } = req.params;
        const repo = AppDataSource.getRepository(ContentComment);
        await repo.delete(id);
        return res.status(204).send();
    }

    // [USER] Index
    async index(req: Request, res: Response) {
        const repo = AppDataSource.getRepository(ContentComment);
        const contents = await repo.find({ order: { createdAt: "DESC" } });
        return res.json(contents);
    }

    // [USER] Show + Comments
    async show(req: Request, res: Response) {
        const { id } = req.params;
        const repo = AppDataSource.getRepository(ContentComment);
        const content = await repo.findOne({
            where: { id },
            relations: ["comments", "comments.user"]
        });
        return res.json(content);
    }

    // [USER] Add Comment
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