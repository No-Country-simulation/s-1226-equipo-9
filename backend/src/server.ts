import dotenv from "dotenv";
import app from "./app";
import { testConnection, closePool } from "./db";

dotenv.config();

const PORT = parseInt(process.env.PORT || "3000", 10);

async function startServer(): Promise<void> {
    try {
        const connectionSuccess = await testConnection();
        if (!connectionSuccess) {
            console.error("Database connection failed, exiting");
            process.exit(1);
        }
        app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
    } catch (error) {
        console.error("Error starting server:", error);
        process.exit(1);
    }
}

process.on("SIGTERM", async () => {
    await closePool();
    process.exit(0);
});

process.on("SIGINT", async () => {
    await closePool();
    process.exit(0);
});

startServer();