import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "../src/routes/auth.routes.js";
import rifasRoutes from "../src/routes/rifas.routes.js";

// 1. Inicializar Express directamente, sin envoltorios de clases
const app = express();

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