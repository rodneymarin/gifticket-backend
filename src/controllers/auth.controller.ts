import type { Request, Response } from "express";
import { z } from "zod";
import type authSchema from "../validations/auth.schema.js";
import jwt from "jsonwebtoken";
import authConfig from "../config/auth.config.js";
import Send from "../utils/response.utils.js";
import bcrypt from "bcryptjs";
import type { NewUserDTO } from "../models/user.model.js";
import { createUserService, getUserByEmailService, getUserByIdService, updateUserService } from "../services/user.service.js";

async function loginController(req: Request, res: Response) {
	const { email, password } = req.body as z.infer<typeof authSchema.loginSchema>;
	//check if email exists in database
	const user = await getUserByEmailService(email);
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
	await updateUserService({ id: user.id, refreshToken });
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

async function refreshTokenController(req: Request, res: Response) {
	const refreshToken = req.cookies.refreshToken as string | undefined;
	if (!refreshToken) {
		return Send.unauthorized(res, "No existe refresh token");
	}

	let userId: string;
	try {
		const decodedToken = jwt.verify(refreshToken, authConfig.jwtRefreshKey) as { userId: string; };
		userId = decodedToken.userId;
	} catch (error) {
		console.error("Refresh token inválido o caducado", error);
		return Send.unauthorized(res, "Refresh token inválido o caducado");
	}

	const user = await getUserByIdService(userId);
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

async function registerUserController(req: Request, res: Response) {
	const { email, password, userName } = req.body as z.infer<typeof authSchema.registerUserSchema>;
	try {
		//check if email exists in database
		const existingUser = await getUserByEmailService(email);
		if (existingUser) {
			return Send.error(res, "El correo electrónico ya está registrado con otro usuario");
		}
		const hashedPassword = await bcrypt.hash(password, 12);
		const newUser: NewUserDTO = {
			email,
			password: hashedPassword,
			name: userName
		};
		const result = await createUserService(newUser);
		if (result) {
			return Send.success(res, "Usuario registrado con éxito", { id: result.id, name: result.name, email: result.email });
		}
	} catch (error) {
		console.log("Error al registrar usuario", error);
		return Send.error(res, "Error al registrar usuario", error);
	}
}

async function logoutController(req: Request, res: Response) {
	const userId = (req as any).userId;
	if (!userId) {
		return Send.unauthorized(res);
	}
	const user = await getUserByIdService(userId);
	if (!user) {
		return Send.unauthorized(res);
	}
	await updateUserService({ id: userId, refreshToken: "" });
	return Send.success(res, "Logout exitoso");
}

async function validateUserController(req: Request, res: Response) {
	const userId = (req as any).userId;
	if (!userId) {
		return Send.unauthorized(res);
	}
	const user = await getUserByIdService(userId);
	if (!user) {
		return Send.unauthorized(res);
	}
	return Send.success(res, undefined, {
		id: user.id,
		name: user.name,
		email: user.email
	});
}

async function userInfoController(req: Request, res: Response) {
	const userId = (req as any).userId;
	if (!userId) {
		return Send.unauthorized(res);
	}
	const user = await getUserByIdService(userId);
	if (!user) {
		return Send.unauthorized(res);
	}
	return Send.success(res, undefined, {
		id: user.id,
		name: user.name,
		email: user.email
	});
}

export { loginController, refreshTokenController, registerUserController, logoutController, validateUserController, userInfoController };