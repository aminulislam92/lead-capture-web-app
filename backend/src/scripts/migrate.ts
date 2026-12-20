import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pool } from "../db";

async function run(file: string) {
  const sql = readFileSync(join(__dirname, "..", "..", "db", file), "utf8");
  await pool.query(sql);
  console.log(`Applied db/${file}`);
}

run("schema.sql")
  .catch((err) => {
    console.error("Migration failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
