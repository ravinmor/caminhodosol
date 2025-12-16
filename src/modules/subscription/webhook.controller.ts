import { Request, Response } from "express";
import Stripe from "stripe";
import { AppDataSource } from "../../database/data-source";
import { User } from "../users/user.entity";

export class WebhookController {
    
    async handle(req: Request, res: Response) {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
             apiVersion: "2025-11-17.clover",
        });

        const sig = req.headers["stripe-signature"] as string;
        let event: Stripe.Event;

        try {
            // Valida se a requisição veio mesmo do Stripe
            event = stripe.webhooks.constructEvent(
                req.body, // Aqui precisa ser o RAW BODY (Buffer)
                sig,
                process.env.STRIPE_WEBHOOK_SECRET as string
            );
        } catch (err: any) {
            console.error(`Webhook Error: ${err.message}`);
            return res.status(400).send(`Webhook Error: ${err.message}`);
        }

        const userRepo = AppDataSource.getRepository(User);

        // Tratamento dos Eventos
        switch (event.type) {
            
            // CASO 1: Assinatura criada/paga com sucesso
            case "checkout.session.completed":
                const session = event.data.object as Stripe.Checkout.Session;
                
                // Resgatamos aquele ID que escondemos no metadata
                const userId = session.metadata?.userId;
                
                if (userId) {
                    const user = await userRepo.findOneBy({ id: userId });
                    if (user) {
                        user.isSubscriber = true;
                        user.stripeCustomerId = session.customer as string; // Salvamos o ID do cliente Stripe
                        user.stripeSubscriptionId = session.subscription as string;
                        await userRepo.save(user);
                        console.log(`✅ Usuário ${user.email} agora é um assinante!`);
                    }
                }
                break;

            // CASO 2: Assinatura cancelada ou pagamento falhou
            case "customer.subscription.deleted":
                const subscription = event.data.object as Stripe.Subscription;
                const customerId = subscription.customer as string;
                
                // Busca o usuário pelo ID do Stripe
                const userToDelete = await userRepo.findOneBy({ stripeCustomerId: customerId });
                
                if (userToDelete) {
                    userToDelete.isSubscriber = false;
                    userToDelete.stripeSubscriptionId = null as any; // Remove a assinatura ativa
                    await userRepo.save(userToDelete);
                    console.log(`❌ Assinatura de ${userToDelete.email} cancelada.`);
                }
                break;
        }

        // Retorna 200 pro Stripe parar de tentar enviar
        return res.json({ received: true });
    }
}