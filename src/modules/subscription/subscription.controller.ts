import { Request, Response } from "express";
import Stripe from "stripe";
import { AppDataSource } from "../../database/data-source";
import { User } from "../users/user.entity";
import { getUserFromToken } from "../../utils/getUserFromToken";

export class SubscriptionController {
    
    async createCheckoutSession(req: Request, res: Response) {
        const { priceId } = req.body; // O Front manda qual plano o cara escolheu (price_...)
        const { id: userId } = getUserFromToken(req.headers.authorization);

        const userRepo = AppDataSource.getRepository(User);
        const user = await userRepo.findOneBy({ id: userId });

        if (!user) return res.status(404).json({ error: "User not found" });

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
            apiVersion: "2025-11-17.clover", // Use a versão mais recente sugerida pelo VS Code
        });

        // Passo importante: Se o usuário já tem um ID no Stripe, usamos o mesmo.
        // Se não, o Stripe cria um novo automaticamente no checkout.
        let customerId = user.stripeCustomerId;

        // Se ele já tiver customerId, criamos a sessão vinculada a ele
        // Se não, passamos o email e deixamos o Stripe criar e nos avisar no webhook depois
        
        try {
            const session = await stripe.checkout.sessions.create({
                payment_method_types: ["card"], // Aceitar cartão
                mode: "subscription", // É recorrente
                line_items: [
                    {
                        price: priceId, // ID do plano (Camarada, Financiador, etc)
                        quantity: 1,
                    },
                ],
                success_url: `${process.env.FRONTEND_URL}/payment/success`,
                cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
                customer: customerId || undefined, // Se existir, usa.
                customer_email: customerId ? undefined : user.email, // Se não existir ID, usa o email pra criar
                metadata: {
                    userId: user.id, // <--- O PULO DO GATO: Enviamos o ID do nosso banco escondido no metadata
                },
            });

            return res.json({ sessionId: session.id, url: session.url });
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }
}