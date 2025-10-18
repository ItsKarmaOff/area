import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { launchRoutes } from "./routes/routes";
import swaggerUi from "swagger-ui-express";
import cors from "cors";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { parse } from "yaml";
import path from "path";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { setupDiscordBot } from "./services/discord.services";
import { startGithubPolling } from "./services/github.services";
import { startCronPolling } from "./services/cron.services";
import { startGooglePolling } from "./services/google.services";

dotenv.config();
const app: express.Express = express();

const PORT = process.env.SERVER_PORT;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerPath = path.join(__dirname, "./swagger/doc.yaml");
const swaggerDocument = parse(readFileSync(swaggerPath, "utf8"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use((req, res, next) => {
  res.setHeader("ngrok-skip-browser-warning", "true");
  next();
});

mongoose
  .connect(process.env.MONGO_URI ?? "")
  .then(async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    app.listen(PORT);

    try {
      await setupDiscordBot();
      console.log("Discord bot initialized");
    } catch (error) {
      console.error("Failed to initialize Discord bot:", error);
    }

    try {
      startGithubPolling();
      console.log("GitHub polling service started");
    } catch (error) {
      console.error("Failed to start GitHub polling:", error);
    }

    try {
      startCronPolling();
      console.log("Cron polling service started");
    } catch (error) {
      console.error("Failed to start Cron polling:", error);
    }

    try {
      startGooglePolling();
      console.log("Google polling service started");
    } catch (error) {
      console.error("Failed to start Google polling:", error);
    }
  })
  .catch((error) => console.error(error));

app.use(
  cors({
    origin: process.env.WEB_URL,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(morgan("dev"));
launchRoutes(app);

app.all("/{*any}", (_req, res) => {
  res.status(404).send({ status: "error", message: "Route not found" });
});

export default app;
