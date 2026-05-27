import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import type { ZodType } from "zod";
import Send from "../utils/response.utils.js";

export default class ValidationMiddleware {
	static validateBody(schema: ZodType) {
		return (req: Request, res: Response, next: NextFunction) => {
			try {
				schema.parse(req.body);
				next();
			} catch (error) {
				if (error instanceof ZodError) {
					const formattedErrors: Record<string, string[]> = {};

					error.issues.forEach((err) => {
						const field = err.path.join(".");
						if (!formattedErrors[field]) {
							formattedErrors[field] = [];
						}
						formattedErrors[field].push(err.message);
					});
					return Send.validationErrors(res, formattedErrors);
				}
			}
		};
	}
}