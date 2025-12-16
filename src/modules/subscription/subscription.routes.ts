import { Router } from "express";
import { SubscriptionController } from "./subscription.controller";
import { ensureAuthenticated } from "../../middleware/ensureAuthenticated";

const subscriptionRoutes = Router();
const controller = new SubscriptionController();

// Todas as rotas de assinatura exigem estar logado
subscriptionRoutes.use(ensureAuthenticated);

// Rota para criar a sessão de pagamento (Checkout)
// POST /subscriptions/checkout
subscriptionRoutes.post("/checkout", controller.createCheckoutSession);

export { subscriptionRoutes };