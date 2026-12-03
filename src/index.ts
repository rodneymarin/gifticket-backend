import "./config/env.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { promises as dns } from "node:dns";
import { MongoClient } from "mongodb";
import authRoutes from "./routes/auth.routes.js";
import rifasRoutes from "./routes/rifas.routes.js";
import { closeDatabaseConnection } from "./config/mongo.js";

const app = express();

const ALLOWED_ORIGINS = ["http://localhost:3000", "https://rifas-frontend.vercel.app", "https://rifas-frontend.rodneymarin.com"];

// app.use(
// 	cors({
// 		origin: (origin, callback) => {
// 			if (!origin || ALLOWED_ORIGINS.includes(origin)) {
// 				callback(null, true);
// 			} else {
// 				callback(null, false); // Bloquea sin tirar excepción 500 en Vercel
// 			}
// 		},
// 		methods: "GET,OPTIONS,PATCH,DELETE,POST,PUT",
// 		credentials: true,
// 		allowedHeaders: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization",
// 		optionsSuccessStatus: 200
// 	})
// );

app.use((req, res, next) => {
	if (req.method === 'OPTIONS') {
		res.status(200).send('OK');
		return;
	}
	next();
});

app.use(express.json());
app.use(cookieParser());

// Diagnóstico temporal (sin secretos): permite identificar por qué falla la BD en Vercel.
app.get("/health/db", async (_req, res) => {
	const uri = process.env.MONGODB_URI;
	if (!uri) {
		res.json({
		hasMongoUri: false,
		connected: false,
		reason: "missing_env",
		envFlags: {
			jwtKey: !!process.env.JWT_KEY,
			jwtRefreshKey: !!process.env.JWT_REFRESH_KEY,
			jwtExpiration: !!process.env.JWT_EXPIRATION,
			jwtRefreshExpiration: !!process.env.JWT_REFRESH_EXPIRATION,
		},
	});
		return;
	}

	const envFlags = {
		jwtKey: !!process.env.JWT_KEY,
		jwtRefreshKey: !!process.env.JWT_REFRESH_KEY,
		jwtExpiration: !!process.env.JWT_EXPIRATION,
		jwtRefreshExpiration: !!process.env.JWT_REFRESH_EXPIRATION,
	};
	const hostname = new URL(uri).hostname;
	let dnsStatus: unknown;
	try {
		const srv = await dns.resolveSrv(`_mongodb._tcp.${hostname}`);
		dnsStatus = { ok: true, records: srv.length };
	} catch (error) {
		dnsStatus = { ok: false, errorCode: (error as { code?: string; })?.code ?? null };
	}

	let client: MongoClient | undefined;
	try {
		client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
		await client.connect();
		const databaseName = decodeURIComponent(new URL(uri).pathname.slice(1));
		await client.db(databaseName).command({ ping: 1 });
		res.json({ hasMongoUri: true, hostname, dnsStatus, envFlags, connected: true, databaseName });
	} catch (error) {
		res.json({
			hasMongoUri: true,
			hostname,
			dnsStatus,
			envFlags,
			connected: false,
			errorName: error instanceof Error ? error.name : "unknown",
			errorCode: (error as { code?: string; })?.code ?? null,
		});
	} finally {
		await client?.close();
	}
});

app.use("/rifas", rifasRoutes);
app.use("/auth", authRoutes);

process.on("SIGINT", () => {
	console.log("Received SIGINT. Shutting down gracefully...");
	closeDatabaseConnection();
	process.exit(0);
});

process.on("SIGTERM", () => {
	console.log("Received SIGTERM. Shutting down gracefully...");
	closeDatabaseConnection();
	process.exit(0);
});

try {
	const PORT = process.env.PORT || 5001;
	console.log("Iniciando API de Gifticket...");

	app.listen(PORT, () => {
		console.log(`Escuchando en puerto ${PORT}`);
	});
} catch (error) {
	console.log(`Fallo al iniciar el servidor`, error);
	process.exit(1);
}

export default app;