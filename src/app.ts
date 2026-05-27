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
		this.app.use(
			cors({
				origin: ["http://localhost:3000", "https://rifas-frontend.vercel.app", "https://rifas-frontend.rodneymarin.com"],
				methods: "GET,OPTIONS,PATCH,DELETE,POST,PUT",
				credentials: true,
				allowedHeaders: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization",
				optionsSuccessStatus: 200
			})
		);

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