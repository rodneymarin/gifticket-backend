import "dotenv/config";
import App from "./app.js";

const app = new App;

if (!process.env.VERCEL) {
	app.start();

	process.on("SIGINT", () => {
		console.log("Received SIGINT. Shutting down gracefully...");
		app.stop();
		process.exit(0);
	});

	process.on("SIGTERM", () => {
		console.log("Received SIGTERM. Shutting down gracefully...");
		app.stop();
		process.exit(0);
	});
} else {
	const { connectToDatabase } = await import("./config/mongo.js");
	connectToDatabase().catch((err) => console.error("Error conectando a DB en Vercel", err));
}

export default app.app;

// Export the app for testing
//export { app };