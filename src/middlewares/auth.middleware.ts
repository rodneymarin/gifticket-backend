import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import Send from "../utils/response.utils.js";
import authConfig from "../config/auth.config.js";

export interface DecodedToken {
	userId: string;
}

function authenticateUserMiddleware(req: Request, res: Response, next: NextFunction) {
	const authHeader = req.headers.authorization;
	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		console.error("No existe token");
		return Send.unauthorized(res);
	}
	const token = authHeader.split(" ")[1];
	if (!token) {
		console.error("No existe token");
		return Send.unauthorized(res);
	}

	try {
		const decodedToken = jwt.verify(token, authConfig.jwtKey) as DecodedToken;
		(req as any).userId = decodedToken.userId;
		next();
	} catch (error) {
		console.error("Fallo en la autenticación", error);
		return Send.unauthorized(res);
	}
}

function tokenValidationMiddleware(req: Request, res: Response, next: NextFunction) {
	const authHeader = req.headers.authorization;
	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		console.error("No existe token");
		return Send.unauthorized(res);
	}
	const token = authHeader.split(" ")[1];
	if (!token) {
		console.error("No existe token");
		return Send.unauthorized(res, "No existe token");
	}
	try {
		const decodedToken = jwt.verify(token, authConfig.jwtKey) as DecodedToken;
		(req as any).userId = decodedToken.userId;
		next();
	} catch (error) {
		console.error("Fallo en la autenticación de token", error);
		return Send.unauthorized(res, "Token inválido o caducado");
	}
}

function refreshTokenValidationMiddleware(req: Request, res: Response, next: NextFunction) {
	// const authHeader = req.headers.authorization;
	// if (!authHeader || !authHeader.startsWith("Bearer ")) {
	// 	console.error("No existe token");
	// 	return Send.unauthorized(res);
	// }
	// const refreshToken = authHeader.split(" ")[1];

	// if (!refreshToken) {
	// 	console.error("No existe refresh token");
	// 	return Send.unauthorized(res, "No existe refresh token");
	// }

	// try {
	// 	const decodedToken = jwt.verify(refreshToken, authConfig.jwtRefreshKey) as DecodedToken;
	// 	(req as any).userId = decodedToken.userId;
	// 	next();
	// } catch (error) {
	// 	console.error("Fallo en la autenticación de refresh token", error);
	// 	return Send.unauthorized(res, "Refresh token inválido o caducadoc");
	// }
	next();
}

export { authenticateUserMiddleware, tokenValidationMiddleware, refreshTokenValidationMiddleware };