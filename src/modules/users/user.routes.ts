import { Router } from "express";
import { UserController } from "./user.controller";
import { ensureAuthenticated } from "../../middleware/ensureAuthenticated";

const userRoutes = Router();
const userController = new UserController();

userRoutes.post("/", userController.create);

// Rotas Protegidas
userRoutes.get("/profile", ensureAuthenticated, userController.show);
userRoutes.put("/", ensureAuthenticated, userController.update);
userRoutes.delete("/", ensureAuthenticated, userController.delete)

export { userRoutes };