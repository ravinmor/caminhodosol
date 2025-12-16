import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
// Importando a entidade Post do outro módulo
import { Post } from "../posts/post.entity"; 

@Entity("users")
export class User {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({ unique: true })
    email: string;

    @Column({ select: false })
    password: string;

    // --- Dados do Stripe ---
    @Column({ nullable: true })
    stripeCustomerId: string;

    @Column({ nullable: true })
    stripeSubscriptionId: string;

    @Column({ default: false })
    isSubscriber: boolean; 

    @Column({ type: "enum", enum: ["user", "admin"], default: "user" })
    role: "user" | "admin";

    // Relacionamento com o módulo de Posts
    @OneToMany(() => Post, post => post.author)
    posts: Post[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}