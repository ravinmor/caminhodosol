import { Router } from "express";
import { ContentController } from "./content-comment.controller";
import { ensureAuthenticated } from "../../middleware/ensureAuthenticated"; // Ajuste o caminho
import { ensureAdmin } from "../../middleware/ensureAdmin";

const contentRoutes = Router();
const contentController = new ContentController();

contentRoutes.use(ensureAuthenticated);

// Públicas (Logado)
contentRoutes.get("/", contentController.index);
contentRoutes.get("/:id", contentController.show);
contentRoutes.post("/:id/comments", contentController.addComment);

// Admin
contentRoutes.post("/", ensureAdmin, contentController.create);
contentRoutes.put("/:id", ensureAdmin, contentController.update);
contentRoutes.delete("/:id", ensureAdmin, contentController.delete);

export { contentRoutes };