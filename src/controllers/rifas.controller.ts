import { type Request, type Response } from "express";
import type Rifa from "../models/rifa.model.js";
import RifaService from "../services/rifa.service.js";
import Send from "../utils/response.utils.js";
import type { Partial_RifaDBData, RifaDBData, RifaSummary } from "../models/rifa.model.js";
import { is } from "zod/locales";

export default class RifasController {
	static async getRifasSummaryByUser(req: Request, res: Response): Promise<void> {
		try {
			const userId = (req as any).userId;

			const rifas: RifaSummary[] = await RifaService.fetchRifasSummaryByUser(userId);
			const response = {
				status: "success",
				data: rifas,
				userId,
			};
			//const response = "hola";
			res.status(200).json(response);
		} catch (err) {
			return Send.error(res, "Error al obtener rifas", err);
		}
	}

	static async getRifa(req: Request, res: Response): Promise<void> {
		try {
			const userId = (req as any).userId;
			const rifaId = req.params.id as string;

			const rifa = await RifaService.fetchRifa(userId, rifaId);
			const response = {
				status: "success",
				data: rifa,
				userId,
			};
			//const response = "hola";
			res.status(200).json(response);
		} catch (err) {
			return Send.error(res, "Error al obtener rifa", err);
		}
	}

	static async createRifa(req: Request, res: Response): Promise<void> {
		try {
			const userId: string = (req as any).userId;
			const body = (req as any).body;
			const newRifaData: RifaDBData = {
				...body,
				userId: userId,
				disabled: false,
			};

			const newRifa = await RifaService.createRifa(newRifaData);

			const response = {
				status: "success",
				data: newRifa,
			};

			res.status(200).json(response);
		} catch (error) {
			return Send.error(res, "Error al crear nueva rifa", error);
		}

	}

	static async updateRifa(req: Request, res: Response): Promise<void> {
		try {
			//const userId: string = (req as any).userId;
			const body = (req as any).body;
			const rifaId: string = (req as any).params.id;
			const updateDataRifa: Partial_RifaDBData = {
				...body,
			};
			const isRifaUpdated = await RifaService.updateRifa(updateDataRifa, rifaId);
			if (!isRifaUpdated) {
				return Send.error(res, "Error al actualizar datos en rifa");
			}
			const response = {
				status: "success",
				data: {},
			};
			res.status(200).json(response);
		} catch (error) {
			return Send.error(res, "Error al actualizar datos en rifa", error);
		}

	}

	static async removeRifa(req: Request, res: Response): Promise<void> {
		try {
			const userId = (req as any).userId;
			const rifaId: string = (req as any).params.id;
			const isRifaRemoved = await RifaService.removeRifa(userId, rifaId);
			if (!isRifaRemoved) {
				return Send.error(res, "Error al eliminar rifa");
			}
			const response = {
				status: "success",
				data: {},
			};
			res.status(200).json(response);
		} catch (error) {
			return Send.error(res, "Error al eliminar rifa", error);
		}

	}
}