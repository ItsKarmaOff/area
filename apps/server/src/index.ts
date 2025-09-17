import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { launchRoutes } from "./routes/routes";
import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import cors from "cors";

dotenv.config();
const app: express.Express = express();

const PORT = process.env.PORT;

const URL = `http://localhost:${PORT}`;

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AREA API",
      version: "1.0.0",
      description: "API documentation",
    },
    servers: [
      {
        url: URL,
      },
    ],
  },
  apis: ["./src/routes/*.ts"],
};

const swaggersDocs = swaggerJsDoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggersDocs));

mongoose
  .connect(process.env.MONGO_URI ?? "")
  .then((r) => {
    console.log(`Server running on http://localhost:${PORT}`);
    app.listen(PORT);
  })
  .catch((error) => console.error(error));

app.use(cors());
app.use(express.json());
launchRoutes(app);

app.all("/{*any}", (req, res, next) => {
  res.status(404).send({ status: "error", message: "Route not found" });
});

export default app;
