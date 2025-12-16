import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, ManyToMany, JoinTable } from "typeorm";
import { User } from "../users/user.entity";
import { Post } from "../posts/post.entity";

@Entity("comments")
export class Comment {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("text")
    content: string; 

    @ManyToOne(() => User)
    author: User;

    @ManyToMany(() => User)
    @JoinTable()
    likedBy: User[];

    @ManyToOne(() => Post, post => post.comments)
    post: Post;

    @CreateDateColumn()
    createdAt: Date;
}