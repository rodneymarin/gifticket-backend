import type { Request, Response } from "express";
import { z } from "zod";
import type authSchema from "../validations/auth.schema.js";
import jwt from "jsonwebtoken";
import authConfig from "../config/auth.config.js";
import Send from "../utils/response.utils.js";
import UserService from "../services/user.service.js";
import bcrypt from "bcryptjs";
import type { NewUserDTO } from "../models/user.model.js";

export default class AuthController {
	static async login(req: Request, res: Response) {
		const { email, password } = req.body as z.infer<typeof authSchema.loginSchema>;
		//check if email exists in database
		const user = await UserService.getUserByEmail(email);
		if (!user) {
			return Send.unauthorized(res, "Credenciales inválidas");
		}
		//check the password
		const isPasswordValid = await bcrypt.compare(password, user.password);
		if (!isPasswordValid) {
			return Send.unauthorized(res, "Credenciales inválidas");
		}
		const accessToken = jwt.sign(
			{ userId: user.id },
			authConfig.jwtKey,
			{ expiresIn: authConfig.jwtExpiration as any }
		);
		const refreshToken = jwt.sign(
			{ userId: user.id },
			authConfig.jwtRefreshKey,
			{ expiresIn: authConfig.jwtRefreshExpiration as any }
		);
		await UserService.updateUser({ id: user.id, refreshToken });
		// res.cookie("accessToken", accessToken, {
		// 	...cookieOptionsBase,
		// 	maxAge: 24 * 60 * 60 * 1000
		// });
		// res.cookie("refreshToken", refreshToken, {
		// 	...cookieOptionsBase,
		// 	maxAge: 72 * 60 * 60 * 1000, //72 horas
		// });
		return Send.success(res, undefined, {
			user: {
				id: user.id,
				name: user.name,
				email: user.email
			},
			session: {
				accessToken,
				refreshToken
			}

		});
	}

	static async refreshToken(req: Request, res: Response) {
		const refreshToken = req.cookies.refreshToken;
		const userId = (req as any).userId;
		if (!userId) {
			console.error("No existe userId");
			return Send.unauthorized(res, "No existe userId");
		}
		if (!refreshToken) {
			console.error("No existe refresh token");
			return Send.unauthorized(res, "No existe refresh token");
		}
		const user = await UserService.getUserById(userId);
		if (!user || !user.refreshToken) {
			console.error("No existe refresh token");
			return Send.unauthorized(res, "No existe refresh token");
		}
		if (user.refreshToken !== refreshToken) {
			console.error("Refresh token inválido");
			return Send.unauthorized(res, "Refresh token inválido");
		}
		//generate new access token
		const newAccessToken = jwt.sign(
			{ userId: user.id },
			authConfig.jwtKey,
			{ expiresIn: authConfig.jwtExpiration as any }
		);
		return Send.success(res, undefined, {
			user: {
				id: user.id,
				name: user.name,
				email: user.email
			},
			session: {
				accessToken: newAccessToken,
				refreshToken
			}

		});
	}

	static async register(req: Request, res: Response) {
		const { email, password, userName } = req.body as z.infer<typeof authSchema.registerUserSchema>;
		try {
			//check if email exists in database
			const existingUser = await UserService.getUserByEmail(email);
			if (existingUser) {
				return Send.error(res, "El correo electrónico ya está registrado con otro usuario");
			}
			const hashedPassword = await bcrypt.hash(password, 12);
			const newUser: NewUserDTO = {
				email,
				password: hashedPassword,
				name: userName
			};
			const result = await UserService.createUser(newUser);
			if (result) {
				return Send.success(res, "Usuario registrado con éxito", { id: result.id, name: result.name, email: result.email });
			}
		} catch (error) {
			console.log("Error al registrar usuario", error);
			return Send.error(res, "Error al registrar usuario", error);
		}
	}

	static async logout(req: Request, res: Response) {
		const userId = (req as any).userId;
		if (!userId) {
			return Send.unauthorized(res);
		}
		const user = await UserService.getUserById(userId);
		if (!user) {
			return Send.unauthorized(res);
		}
		UserService.updateUser({ id: userId, refreshToken: "" });
		return Send.success(res, "Logout exitoso");
	}

	static async validate(req: Request, res: Response) {
		const userId = (req as any).userId;
		if (!userId) {
			return Send.unauthorized(res);
		}
		const user = await UserService.getUserById(userId);
		if (!user) {
			return Send.unauthorized(res);
		}
		return Send.success(res, undefined, {
			id: user.id,
			name: user.name,
			email: user.email
		});
	}

	static async userInfo(req: Request, res: Response) {
		const userId = (req as any).userId;
		if (!userId) {
			return Send.unauthorized(res);
		}
		const user = await UserService.getUserById(userId);
		if (!user) {
			return Send.unauthorized(res);
		}
		return Send.success(res, undefined, {
			id: user.id,
			name: user.name,
			email: user.email
		});
	}
}