import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { config } from "./config";
import { pool } from "./db";
import { leadsRouter } from "./routes/leads";

export const app = express();

app.use(cors({ origin: config.corsOrigins }));
app.use(express.json({ limit: "50kb" }));

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch {
    res.status(503).json({ status: "error", database: "unreachable" });
  }
});

app.use("/api/leads", leadsRouter);

// 404 for unknown routes
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Central error handler (Express 5 forwards async errors here)
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ error: "Malformed JSON body" });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});
