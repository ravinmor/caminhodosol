import { Router } from "express";
import { SessionController } from "./session.controller";

const authRoutes = Router();
const sessionController = new SessionController();

authRoutes.post("/login", sessionController.login);

export { authRoutes };