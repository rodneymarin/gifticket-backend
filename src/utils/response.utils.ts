import type { Response } from "express";

export default class Send {
	static success(res: Response, message: string = "success", data?: any): void {
		res.status(200).json({
			status: 200,
			message: message,
			data: data,
		});
	}

	static error(res: Response, message: string = "error", data?: any): void {
		res.status(500).json({
			status: 500,
			message: message,
			data: data,
		});
	}

	static unauthorized(res: Response, message: string = "unauthorized", data?: any): void {
		res.status(401).json({
			status: 401,
			message: message,
			data: data,
		});
	}

	static validationErrors(res: Response, errors: Record<string, string[]>): void {
		res.status(422).json({
			status: 422,
			message: "Error de validación",
			errors: errors,
		});
	}
}