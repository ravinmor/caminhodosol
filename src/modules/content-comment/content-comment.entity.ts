import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from "typeorm";
import { User } from "../users/user.entity";
import { Content } from "../content/content.entity";

@Entity("content_comments")
export class ContentComment {
    @PrimaryGeneratedColumn("uuid")
    id: string; // Você pode adicionar ! se estiver sem strictPropertyInitialization

    @Column("text")
    text: string; // O texto do comentário

    @ManyToOne(() => User)
    user: User; // Quem comentou

    @ManyToOne(() => Content, content => content.comments)
    content: Content; // Em qual vídeo/texto comentou

    @CreateDateColumn()
    createdAt: Date;
}