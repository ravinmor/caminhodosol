import { Router } from "express";
import { CommentController } from "./comment.controller";
import { ensureAuthenticated } from "../../middleware/ensureAuthenticated";

const commentRoutes = Router();
const controller = new CommentController();

commentRoutes.use(ensureAuthenticated);

commentRoutes.post("/", controller.create);
commentRoutes.delete("/:id", controller.delete);
commentRoutes.patch("/:id/like", controller.like);

export { commentRoutes };