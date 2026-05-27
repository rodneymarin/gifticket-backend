import { Router, type RequestHandler } from "express";

type RouteMethods = "get" | "post" | "put" | "delete" | "patch";

export interface RouteConfig {
	method: RouteMethods;
	path: string;
	handler: RequestHandler;
	middlewares?: RequestHandler[];
}

export default abstract class BaseRouter {
	public router: Router;

	constructor() {
		this.router = Router();
		this.RegisterRoutes();
	}

	protected abstract routes(): RouteConfig[];

	private RegisterRoutes(): void {
		this.routes().forEach(({ method, path, handler, middlewares = [] }) => {
			this.router[method](path, ...middlewares, handler);
		});
	}
}