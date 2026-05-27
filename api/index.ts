import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "../src/routes/auth.routes.js";
import rifasRoutes from "../src/routes/rifas.routes.js";
import cors from "cors";

// 1. Inicializar Express directamente, sin envoltorios de clases
const app = express();

const ALLOWED_ORIGINS = ["http://localhost:3000", "https://rifas-frontend.vercel.app", "https://rifas-frontend.rodneymarin.com"];

app.use(
	cors({
		origin: (origin, callback) => {
			if (!origin || ALLOWED_ORIGINS.includes(origin)) {
				callback(null, true);
			} else {
				callback(null, false); // Bloquea sin tirar excepción 500 en Vercel
			}
		},
		methods: "GET,OPTIONS,PATCH,DELETE,POST,PUT",
		credentials: true,
		allowedHeaders: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization",
		optionsSuccessStatus: 200
	})
);

// 2. Middlewares esenciales
app.use((req, res, next) => {
	if (req.method === 'OPTIONS') {
		res.status(200).send('OK');
		return;
	}
	next();
});

app.use(express.json());
app.use(cookieParser());

// 3. Inyección de rutas
app.use("/rifas", rifasRoutes.router);
app.use("/auth", authRoutes.router);

// 4. Exportar la instancia pura que Vercel espera
export default app;