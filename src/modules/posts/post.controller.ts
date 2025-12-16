import { Request, Response } from "express";
import { AppDataSource } from "../../database/data-source";
import { Post } from "./post.entity";
import { getUserFromToken } from "../../utils/getUserFromToken";

export class PostController {
    
    // [USER] Criar Post
    async create(req: Request, res: Response) {
        const { title, content } = req.body;
        // Extração limpa do token
        const { id: userId } = getUserFromToken(req.headers.authorization);

        const repo = AppDataSource.getRepository(Post);
        const post = repo.create({
            title,
            content,
            author: { id: userId } // Link automático com o usuário
        });

        await repo.save(post);
        return res.status(201).json(post);
    }

    // [USER] Listar Feed
    async index(req: Request, res: Response) {
        const repo = AppDataSource.getRepository(Post);
        const posts = await repo.find({
            relations: ["author"], // Traz quem escreveu
            order: { createdAt: "DESC" }
        });
        return res.json(posts);
    }

    async show(req: Request, res: Response) {
        const { id } = req.params;
        let userId = null;
        try { userId = getUserFromToken(req.headers.authorization).id; } catch (e) {}

        const repo = AppDataSource.getRepository(Post);
        
        const post = await repo.findOne({
            where: { id },
            relations: ["author", "comments", "comments.author", "comments.likedBy", "likedBy"], 
            order: { comments: { createdAt: "DESC" } }
        });

        if (!post) return res.status(404).json({ error: "Not found" });

        const postResponse = {
            ...post,
            likes: post.likedBy.length,
            isLiked: userId ? post.likedBy.some(u => u.id === userId) : false,
            likedBy: undefined, 
            
            comments: post.comments.map(c => ({
                ...c,
                likes: c.likedBy.length,
                isLiked: userId ? c.likedBy.some(u => u.id === userId) : false,
                likedBy: undefined
            }))
        };

        return res.json(postResponse);
    }

    async delete(req: Request, res: Response) {
        const { id } = req.params;
        const { id: userId, role } = getUserFromToken(req.headers.authorization);

        const repo = AppDataSource.getRepository(Post);
        const post = await repo.findOne({ where: { id }, relations: ["author"] });

        if (!post) return res.status(404).json({ error: "Post not found" });

        // Regra de Ouro: Só o dono OU Admin pode deletar
        if (post.author.id !== userId && role !== "admin") {
            return res.status(403).json({ error: "Not authorized to delete this post" });
        }

        await repo.delete(id);
        return res.status(204).send();
    }

    async like(req: Request, res: Response) {
        const { id } = req.params;
        const { id: userId } = getUserFromToken(req.headers.authorization);
        
        const repo = AppDataSource.getRepository(Post);
        
        const post = await repo.findOne({ 
            where: { id }, 
            relations: ["likedBy"] 
        });

        if (!post) return res.status(404).json({ error: "Post not found" });

        const existingLikeIndex = post.likedBy.findIndex(user => user.id === userId);

        let isLiked = false;

        if (existingLikeIndex !== -1) {
            post.likedBy.splice(existingLikeIndex, 1);
            isLiked = false;
        } else {
            post.likedBy.push({ id: userId } as any);
            isLiked = true;
        }

        await repo.save(post);

        return res.json({ 
            likes: post.likedBy.length, 
            isLiked 
        });
    }
}