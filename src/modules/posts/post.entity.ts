import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, ManyToMany, JoinTable } from "typeorm";
import { User } from "../users/user.entity";
import { Comment } from "../comment/comment.entity"; // <--- Comment do Fórum

@Entity("posts")
export class Post {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    title: string;

    @Column("text")
    content: string;

    @ManyToMany(() => User)
    @JoinTable() // Cria a tabela pivô automaticamente (posts_liked_by_users)
    likedBy: User[];

    @ManyToOne(() => User, user => user.posts)
    author: User;

    @OneToMany(() => Comment, comment => comment.post)
    comments: Comment[];

    @CreateDateColumn()
    createdAt: Date;
}