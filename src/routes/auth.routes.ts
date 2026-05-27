import AuthController from "../controllers/auth.controller.js";
import AuthMiddleware from "../middlewares/auth.middleware.js";
import ValidationMiddleware from "../middlewares/validation.middleware.js";
import authSchema from "../validations/auth.schema.js";
import BaseRouter, { type RouteConfig } from "./router.js";

class AuthRouter extends BaseRouter {
	protected routes(): RouteConfig[] {
		return [
			//login
			{
				method: "post",
				path: "/login",
				middlewares: [
					ValidationMiddleware.validateBody(authSchema.loginSchema)
				],
				handler: AuthController.login
			},
			//register
			{
				method: "post",
				path: "/register",
				middlewares: [
					ValidationMiddleware.validateBody(authSchema.registerUserSchema)
				],
				handler: AuthController.register
			},
			//logout
			{
				method: "post",
				path: "/logout",
				middlewares: [
					AuthMiddleware.authenticateUser
				],
				handler: AuthController.logout
			},
			//refresh token
			{
				method: "post",
				path: "/refresh-token",
				middlewares: [
					AuthMiddleware.refreshTokenValidation
				],
				handler: AuthController.refreshToken
			},
			//validate token
			{
				method: "post",
				path: "/validate-token",
				middlewares: [
					AuthMiddleware.tokenValidation
				],
				handler: AuthController.validate
			},
			//get user info
			{
				method: "get",
				path: "/me",
				middlewares: [
					AuthMiddleware.tokenValidation
				],
				handler: AuthController.userInfo
			}
		];
	}
}

export default new AuthRouter;