import { MongoClient, Db, Collection, type Document } from "mongodb";

/**
 * La base de datos se toma del propio MONGODB_URI (por ejemplo, .../GifTickets).
 * MONGODB_DB_NAME permite sobreescribirla si algún entorno lo necesita.
 */
function resolveDatabaseName(uri: string): string {
	const configuredName = process.env.MONGODB_DB_NAME?.trim();
	if (configuredName) {
		return configuredName;
	}

	const databaseName = decodeURIComponent(new URL(uri).pathname.slice(1));
	if (!databaseName) {
		throw new Error("MONGODB_URI debe incluir el nombre de la base de datos (por ejemplo, mongodb+srv://.../GifTickets).");
	}

	return databaseName;
}

// Usamos el objeto 'global' de Node para mantener la conexión viva entre ejecuciones de la Lambda
// Esto evita que en desarrollo local con recargas en caliente (hot reload) se dupliquen las conexiones.
let cachedClient: MongoClient | null = (global as any).mongoClient || null;
let cachedDb: Db | null = (global as any).mongoDb || null;

async function connectToDatabase(): Promise<Db> {
	// 1. Si ya tenemos la conexión en caché (reutilización de la instancia de la Lambda)
	if (cachedClient && cachedDb) {
		return cachedDb;
	}

	const uri = process.env.MONGODB_URI;
	if (!uri) {
		throw new Error(
			"MONGODB_URI environment variable is not defined. Please check your .env file."
		);
	}

	try {
		// 2. Configurar el cliente con optimizaciones estrictas para Serverless
		const client = new MongoClient(uri, {
			appName: "Gifticket",
			// Configuraciones críticas para entornos Serverless:
			maxPoolSize: 10,     // Limita las conexiones por instancia de Lambda para no saturar Atlas
			minPoolSize: 0,      // Permite que las conexiones bajen a 0 cuando la función esté inactiva
			connectTimeoutMS: 5000, // No dejes que la petición se quede colgada infinitamente si la DB cae
			socketTimeoutMS: 30000,
		});

		console.log("Iniciando nueva conexión a MongoDB...");
		await client.connect();
		const database = client.db(resolveDatabaseName(uri));

		// 3. Guardar en la caché local de la instancia actual
		cachedClient = client;
		cachedDb = database;

		// 4. Guardar en el objeto global de Node (Crucial para el entorno de desarrollo local y Vercel)
		(global as any).mongoClient = client;
		(global as any).mongoDb = database;

		console.log("Conexión exitosa a MongoDB.");
		return cachedDb;
	} catch (error) {
		console.error("Fallo crítico al conectar a MongoDB:", error);
		throw error;
	}
}

function getCollection<T extends Document>(collectionName: string): Collection<T> {
	// Intentamos recuperar la base de datos de la caché global si existe
	const db = cachedDb || (global as any).mongoDb;

	if (!db) {
		throw new Error("Database not connected. Asegúrate de llamar a connectToDatabase() antes de interactuar con los modelos.");
	}

	return db.collection(collectionName);
}

async function closeDatabaseConnection(): Promise<void> {
	// En Serverless casi nunca cerramos la conexión manualmente porque queremos reutilizarla,
	// pero lo dejamos para cuando se ejecute localmente (SIGINT/SIGTERM).
	if (cachedClient) {
		await cachedClient.close();
		cachedClient = null;
		cachedDb = null;
		delete (global as any).mongoClient;
		delete (global as any).mongoDb;
		console.log("Conexión a MongoDB cerrada limpiamente.");
	}
}

export { connectToDatabase, getCollection, closeDatabaseConnection };