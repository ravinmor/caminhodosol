import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from "typeorm";
import { ContentComment } from "../content-comment/content-comment.entity";

export enum ContentType {
    VIDEO = "video",
    TEXT = "text",
}

@Entity("contents")
export class Content {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    title: string;

    @Column({ nullable: true })
    slug: string;

    @Column({ nullable: true, type: "text" })
    description: string;

    @Column({ type: "enum", enum: ContentType, default: ContentType.VIDEO })
    type: ContentType;

    @Column({ nullable: true })
    url: string;

    @Column({ type: "text", nullable: true })
    body: string;

    @Column({ nullable: true })
    duration: string;

    @Column({ nullable: true })
    thumbnail: string;

    @Column({ default: true })
    isExclusive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @OneToMany(() => ContentComment, comment => comment.content)
    comments: ContentComment[];
}