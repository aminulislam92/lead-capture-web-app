import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pool } from "../db";

const sql = readFileSync(join(__dirname, "..", "..", "db", "seed.sql"), "utf8");

pool
  .query(sql)
  .then(() => console.log("Seeded sample leads"))
  .catch((err) => {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
