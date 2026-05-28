import { Router } from "express";
import { loginController, logoutController, refreshTokenController, registerUserController, userInfoController, validateUserController } from "../controllers/auth.controller.js";
import { authenticateUserMiddleware, refreshTokenValidationMiddleware, tokenValidationMiddleware } from "../middlewares/auth.middleware.js";
import { connectToDbMiddleware } from "../middlewares/dbconnection.middleware.js";
import { validateBodyMiddleware } from "../middlewares/validation.middleware.js";
import authSchema from "../validations/auth.schema.js";

const router = Router();

//Login
router.post("/login", connectToDbMiddleware, validateBodyMiddleware(authSchema.loginSchema), loginController);

//Register
router.post("/register", connectToDbMiddleware, validateBodyMiddleware(authSchema.registerUserSchema), registerUserController);

//Logout
router.post("/logout", connectToDbMiddleware, authenticateUserMiddleware, logoutController);

//Refresh
router.post("/refresh-token", connectToDbMiddleware, refreshTokenValidationMiddleware, refreshTokenController);

//Validate
router.post("/validate-token", connectToDbMiddleware, tokenValidationMiddleware, validateUserController);

//Me
router.get("/me", connectToDbMiddleware, tokenValidationMiddleware, userInfoController);

export default router;