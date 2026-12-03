import dotenv from "dotenv";

// En local las credenciales viven en .env.local (ignorado por Git).
// En Vercel las variables ya están en process.env y dotenv no las sobrescribe.
dotenv.config({ path: ".env.local" });
dotenv.config();
