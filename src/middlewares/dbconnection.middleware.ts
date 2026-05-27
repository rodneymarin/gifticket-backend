import type { Request, Response, NextFunction } from "express";
import { connectToDatabase } from "../config/mongo.js";

export default class DbConnectionMiddleware {
	static async connectToDatabase(req: Request, res: Response, next: NextFunction) {
		try {
			await connectToDatabase();
			next();
		} catch (error) {
			console.error("Error conectando a la base de datos en la petición activa:", error);
			res.status(500).json({
				status: "error",
				message: "No se pudo establecer conexión con la base de datos remota."
			});
		}
	}
}