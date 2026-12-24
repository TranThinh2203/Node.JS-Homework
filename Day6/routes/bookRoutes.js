import { Router } from "express";
import * as controller from "../controllers/bookController.js";
import validateBook from "../middlewares/validateBook.js";

const router = Router();

router.get("/", controller.list);
router.get("/:id", controller.find);
router.post("/", validateBook, controller.create);
router.put("/:id", validateBook, controller.update);
router.delete("/:id", controller.remove);

export default router;