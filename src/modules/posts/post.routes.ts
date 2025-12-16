import { Router } from "express";
import { PostController } from "./post.controller";
import { ensureAuthenticated } from "../../middleware/ensureAuthenticated";

const postRoutes = Router();
const controller = new PostController();

postRoutes.use(ensureAuthenticated);

postRoutes.get("/", controller.index);
postRoutes.get("/:id", controller.show);
postRoutes.post("/", controller.create);
postRoutes.delete("/:id", controller.delete);
postRoutes.patch("/:id/like", controller.like);

export { postRoutes };