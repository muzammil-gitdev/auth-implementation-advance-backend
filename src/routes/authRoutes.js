import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { verifyAccessToken } from "../middlewares/verifyAccessToken.js";
const authRouter = Router();

authRouter.post("/signup", authController.signup);
authRouter.post("/login", authController.login);
authRouter.get("/me", verifyAccessToken, authController.getMe);
authRouter.get("/refresh-token", authController.refreshToken);
// authRouter.get("/verify-access-token", verifyAccessToken);

export default authRouter;
