import express from "express";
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

const aa = dotenv.config();
if (aa.error) {
  const aa = dotenv.config({ path: "/etc/secrets/.env" });
  if (aa.error) throw aa.error;
}
console.log("Environment variables loaded", aa);
const app: express.Express = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerPath = path.join(__dirname, "./swagger/doc.yaml");
const swaggerDocument = parse(readFileSync(swaggerPath, "utf8"));

app.use(
  cors({
    origin: process.env.WEB_URL,
    credentials: true,
  })
);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(cookieParser());
app.use(express.json());
app.use(morgan("dev"));
launchRoutes(app);

app.all("/{*any}", (_req, res) => {
  res.status(404).send({ status: "error", message: "Route not found" });
});

export default app;
