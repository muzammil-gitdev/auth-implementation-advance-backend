import { Router } from "express";
import * as authController from "../controllers/authController.js";
const authRouter = Router();

authRouter.post("/signup", authController.signup);
authRouter.post("/login", authController.login);
authRouter.get("/me", authController.getMe);
authRouter.get("/refresh-token", authController.refreshToken);

export default authRouter;
