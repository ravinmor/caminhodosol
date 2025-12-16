import "reflect-metadata";
import express from "express";
import cors from "cors";

import { initializeDatabase } from "./database/data-source";
import { userRoutes } from "./modules/users/user.routes";
import { authRoutes } from "./modules/auth/session.routes";
import { contentRoutes } from "./modules/content/content.routes";
import { postRoutes } from "./modules/posts/post.routes";
import { commentRoutes } from "./modules/comment/comment.routes";
import { WebhookController } from "./modules/subscription/webhook.controller";
import { subscriptionRoutes } from "./modules/subscription/subscription.routes";

const app = express();
// --- ROTA DE WEBHOOK (ANTES DO JSON) ---
// O Stripe exige o corpo "cru" para validar a assinatura
const webhookController = new WebhookController();
app.post(
    "/webhook", 
    express.raw({ type: "application/json" }), // <--- Middleware RAW apenas aqui
    (req, res) => webhookController.handle(req, res)
);
// ---------

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => { return res.status(200).json({ content: "Hello, world!" }) });

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/contents", contentRoutes);
app.use("/posts", postRoutes);
app.use("/comments", commentRoutes);
app.use("/subscriptions", subscriptionRoutes);

const PORT = 3000;

initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`> Server running on port ${PORT}`);
    });
}).catch((error: any) => {
    console.error("> Fatal error starting db:", error);
});