import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import r from "./routes/users.routes";
import { launchRoutes } from "./routes/routes";

dotenv.config();
const app = express();

const PORT = process.env.PORT;

mongoose
  .connect(process.env.MONGO_URI ?? "")
  .then((r) => {
    console.log(`Server running on http://localhost:${PORT}`);
    app.listen(PORT);
  })
  .catch((error) => console.error(error));

app.use(express.json());
launchRoutes(app);
