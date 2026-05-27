import RifasController from "../controllers/rifas.controller.js";
import AuthMiddleware from "../middlewares/auth.middleware.js";
import DbConnectionMiddleware from "../middlewares/dbconnection.middleware.js";
import ValidationMiddleware from "../middlewares/validation.middleware.js";
import rifaSchema, { updateRifaSchema } from "../validations/rifa.schema.js";
import BaseRouter, { type RouteConfig } from "./router.js";

class RifasRouter extends BaseRouter {

	protected routes(): RouteConfig[] {
		return [
			//Obtener todas las rifas de un usuario
			{
				method: "get",
				path: "/",
				middlewares: [
					DbConnectionMiddleware.connectToDatabase,
					AuthMiddleware.authenticateUser
				],
				handler: RifasController.getRifasSummaryByUser
			},

			//Obtener una rifa
			{
				method: "get",
				path: "/:id",
				middlewares: [
					DbConnectionMiddleware.connectToDatabase,
					AuthMiddleware.authenticateUser
				],
				handler: RifasController.getRifa
			},

			//Crear una rifa
			{
				method: "post",
				path: "/create",
				middlewares: [
					DbConnectionMiddleware.connectToDatabase,
					AuthMiddleware.authenticateUser,
					ValidationMiddleware.validateBody(rifaSchema)
				],
				handler: RifasController.createRifa
			},

			//Actualizar una rifa
			{
				method: "patch",
				path: "/update/:id",
				middlewares: [
					DbConnectionMiddleware.connectToDatabase,
					AuthMiddleware.authenticateUser,
					ValidationMiddleware.validateBody(updateRifaSchema)
				],
				handler: RifasController.updateRifa
			},

			//Eliminar una rifa
			{
				method: "delete",
				path: "/delete/:id",
				middlewares: [
					DbConnectionMiddleware.connectToDatabase,
					AuthMiddleware.authenticateUser,
				],
				handler: RifasController.removeRifa
			}
		];


	}
}

export default new RifasRouter();