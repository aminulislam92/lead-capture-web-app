import { app } from "./app";
import { config } from "./config";
import { pool } from "./db";

const server = app.listen(config.port, () => {
  console.log(`API running at http://localhost:${config.port}`);
});

const shutdown = () => {
  server.close(() => {
    pool.end().finally(() => process.exit(0));
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
