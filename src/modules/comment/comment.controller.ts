import { Request, Response } from "express";
import { AppDataSource } from "../../database/data-source";
import { Comment } from "./comment.entity";
import { Post } from "../posts/post.entity";
import { getUserFromToken } from "../../utils/getUserFromToken";

export class CommentController {
    
    // [USER] Criar Comentário no Post
    async create(req: Request, res: Response) {
        const { postId, content } = req.body; 
        const { id: userId } = getUserFromToken(req.headers.authorization);

        const postRepo = AppDataSource.getRepository(Post);
        const commentRepo = AppDataSource.getRepository(Comment);

        const post = await postRepo.findOneBy({ id: postId });
        if (!post) return res.status(404).json({ error: "Post not found" });

        // 1. Cria e Salva
        const comment = commentRepo.create({
            content,
            post,
            author: { id: userId }
        });

        await commentRepo.save(comment);

        // 2. A CORREÇÃO: Busca o comentário completo com os dados do autor
        const commentComplete = await commentRepo.findOne({
            where: { id: comment.id },
            relations: ["author"] // <--- ISSO TRAZ O NOME E A ROLE DO AUTOR
        });

        // 3. Retorna o completo
        return res.status(201).json(commentComplete);
    }

    // [USER/ADMIN] Deletar Comentário
    async delete(req: Request, res: Response) {
        const { id } = req.params;
        const { id: userId, role } = getUserFromToken(req.headers.authorization);

        const repo = AppDataSource.getRepository(Comment);
        const comment = await repo.findOne({ where: { id }, relations: ["author"] });

        if (!comment) return res.status(404).json({ error: "Comment not found" });

        // Só dono ou Admin deleta
        if (comment.author.id !== userId && role !== "admin") {
            return res.status(403).json({ error: "Not authorized" });
        }

        await repo.delete(id);
        return res.status(204).send();
    }

    async like(req: Request, res: Response) {
        const { id } = req.params;
        const { id: userId } = getUserFromToken(req.headers.authorization);
        
        const repo = AppDataSource.getRepository(Comment);
        
        const comment = await repo.findOne({ where: { id }, relations: ["likedBy"] });

        if (!comment) return res.status(404).json({ error: "Comment not found" });

        const existingLikeIndex = comment.likedBy.findIndex(user => user.id === userId);
        let isLiked = false;

        if (existingLikeIndex !== -1) {
            comment.likedBy.splice(existingLikeIndex, 1);
            isLiked = false;
        } else {
            comment.likedBy.push({ id: userId } as any);
            isLiked = true;
        }

        await repo.save(comment);

        return res.json({ likes: comment.likedBy.length, isLiked });
    }
}