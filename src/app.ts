import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import { closeDatabaseConnection, connectToDatabase } from "./config/mongo.js";
import authRoutes from "./routes/auth.routes.js";
import rifasRoutes from "./routes/rifas.routes.js";

export default class App {
	public app: Express;

	constructor() {
		this.app = express();
		this.initMiddlewares();
		this.initRoutes();
	}

	private initMiddlewares(): void {
		// this.app.use(cors({
		// 	origin: [
		// 		'http://localhost:3000', // your frontend url
		// 		'https://gifticket.rodneymarin.com' // your production url optional
		// 	],
		// 	methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
		// 	credentials: true,
		// 	optionsSuccessStatus: 200
		// }));
		this.app.use(async (req, res, next) => {
			try {
				// Forzamos a que resuelva la conexión antes de tocar cualquier controlador o ruta
				await connectToDatabase();
				next();
			} catch (error) {
				console.error("Error conectando a la base de datos en la petición activa:", error);
				res.status(500).json({
					status: "error",
					message: "No se pudo establecer conexión con la base de datos remota."
				});
			}
		});

		this.app.use((req, res, next) => {
			if (req.method === 'OPTIONS') {
				res.status(200).send('OK');
				return;
			}
			next();
		});
		this.app.use(express.json());
		this.app.use(cookieParser());
	}

	private initRoutes(): void {
		this.app.use("/rifas", rifasRoutes.router);
		this.app.use("/auth", authRoutes.router);
	}

	public async start(): Promise<void> {
		const PORT = process.env.PORT || 5001;

		try {
			console.log("Iniciando API de Rifas...");

			// Connect to MongoDB database
			console.log("Connectando a MongoDB...");
			await connectToDatabase();
			console.log("Connectado a MongoDB");

			// Start the Express server
			this.app.listen(PORT, () => {
				console.log(`Escuchando en puerto ${PORT}`);
			});
		} catch (error) {
			console.log(`Fallo al iniciar el servidor`, error);

			// Exit the process if we can't start properly
			// This ensures the application doesn't run in a broken state
			process.exit(1);
		}
	}

	public async stop(): Promise<void> {
		await closeDatabaseConnection();
	}
}