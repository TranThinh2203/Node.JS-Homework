import { Router } from "express";
import * as controller from "../controllers/authController.js";
import requireUser from "../middlewares/requireUser.js";

const router = Router();

router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/logout", requireUser, controller.logout);
router.get("/me", requireUser, controller.me);

export default router;