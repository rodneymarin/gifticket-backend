import { type Request, type Response } from "express";
import type { Partial_RifaDBData, RifaDBData, RifaSummary } from "../models/rifa.model.js";
import Send from "../utils/response.utils.js";
import { createRifaService, fetchRifaService, fetchRifasSummaryByUserService, removeRifaService, updateRifaService } from "../services/rifa.service.js";

async function getRifasSummaryByUserController(req: Request, res: Response): Promise<void> {
	try {
		const userId = (req as any).userId;

		const rifas: RifaSummary[] = await fetchRifasSummaryByUserService(userId);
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

async function getRifaController(req: Request, res: Response): Promise<void> {
	try {
		const userId = (req as any).userId;
		const rifaId = req.params.id as string;

		const rifa = await fetchRifaService(userId, rifaId);
		if (!rifa) {
			res.status(404).json({ status: 404, message: "Rifa no encontrada" });
			return;
		}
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

async function createRifaController(req: Request, res: Response): Promise<void> {
	try {
		const userId = (req as any).userId;
		const body = (req as any).body;
		const newRifaData: RifaDBData = {
			...body,
			userId: userId,
			disabled: false,
		};

		const newRifa = await createRifaService(newRifaData);

		const response = {
			status: "success",
			data: newRifa,
		};

		res.status(200).json(response);
	} catch (error) {
		return Send.error(res, "Error al crear nueva rifa", error);
	}

}

async function updateRifaController(req: Request, res: Response): Promise<void> {
	try {
		const userId: string = (req as any).userId;
		const body = (req as any).body;
		const rifaId: string = (req as any).params.id;
		const existingRifa = await fetchRifaService(userId, rifaId);
		if (!existingRifa) {
			res.status(404).json({ status: 404, message: "Rifa no encontrada" });
			return;
		}
		if (body.startNumber !== undefined && body.startNumber !== existingRifa.startNumber && existingRifa.getSoldTickets() > 0) {
			res.status(422).json({
				status: 422,
				message: "No se puede cambiar la numeración inicial si la rifa ya tiene tickets vendidos"
			});
			return;
		}
		const updateDataRifa: Partial_RifaDBData = {
			...body,
		};
		const isRifaUpdated = await updateRifaService(updateDataRifa, rifaId);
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

async function removeRifaController(req: Request, res: Response): Promise<void> {
	try {
		const userId = (req as any).userId;
		const rifaId: string = (req as any).params.id;
		const isRifaRemoved = await removeRifaService(userId, rifaId);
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

export { getRifasSummaryByUserController, getRifaController, createRifaController, updateRifaController, removeRifaController, };
