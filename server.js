import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import aiRoute from "./src/routes/aiRoute.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(join(__dirname, "public")));

app.use("/ai", aiRoute);

app.listen(process.env.PORT || 5000, () => {
  console.log(`AI Agent running on port ${process.env.PORT || 5000}`);
});