import { Router, type RequestHandler } from "express";
import { connectToDbMiddleware } from "../middlewares/dbconnection.middleware.js";
import { authenticateUserMiddleware } from "../middlewares/auth.middleware.js";
import { createRifaController, getRifaController, getRifasSummaryByUserController, removeRifaController, updateRifaController } from "../controllers/rifas.controller.js";
import { validateBodyMiddleware } from "../middlewares/validation.middleware.js";
import rifaSchema, { updateRifaSchema } from "../validations/rifa.schema.js";

const router = Router();

//Get summary
router.get("/", connectToDbMiddleware, authenticateUserMiddleware, getRifasSummaryByUserController);

//Get rifa by id
router.get("/:id", connectToDbMiddleware, authenticateUserMiddleware, getRifaController);

//Create rifa
router.post("/create", connectToDbMiddleware, authenticateUserMiddleware, validateBodyMiddleware(rifaSchema), createRifaController);

//Update rifa
router.patch("/:id", connectToDbMiddleware, authenticateUserMiddleware, validateBodyMiddleware(updateRifaSchema), updateRifaController);

//Delete rifa
router.delete("/:id", connectToDbMiddleware, authenticateUserMiddleware, removeRifaController);

export default router;