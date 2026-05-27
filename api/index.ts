// api/index.ts
import "dotenv/config";
import App from "../src/app.js"; // Subimos un nivel para buscar tu clase App en src

const appInstance = new App();

const handler = appInstance.app;
export default handler;