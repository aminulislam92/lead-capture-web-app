import { Router, type Request, type Response } from "express";
import { pool } from "../db";
import {
  createLeadSchema,
  fieldErrors,
  idParamSchema,
  listQuerySchema,
  updateLeadSchema,
} from "../validation";

export const leadsRouter = Router();

type LeadRow = {
  id: number;
  name: string;
  email: string;
  message: string;
  status: string;
  created_at: Date;
  updated_at: Date;
};

const COLUMNS = "id, name, email, message, status, created_at, updated_at";

const toLead = (row: LeadRow) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  message: row.message,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

function parseId(req: Request, res: Response): number | null {
  const parsed = idParamSchema.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid lead id" });
    return null;
  }
  return parsed.data.id;
}

// GET /api/leads?status=new&search=anna  -> list leads (newest first)
leadsRouter.get("/", async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query", details: fieldErrors(parsed.error) });
    return;
  }
  const { status, search } = parsed.data;

  const where: string[] = [];
  const values: unknown[] = [];
  if (status) {
    values.push(status);
    where.push(`status = $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    where.push(`(name ILIKE $${values.length} OR email ILIKE $${values.length} OR message ILIKE $${values.length})`);
  }

  const sql = `SELECT ${COLUMNS} FROM leads ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC, id DESC`;
  const { rows } = await pool.query<LeadRow>(sql, values);
  res.json({ data: rows.map(toLead) });
});

// GET /api/leads/:id -> single lead
leadsRouter.get("/:id", async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const { rows } = await pool.query<LeadRow>(`SELECT ${COLUMNS} FROM leads WHERE id = $1`, [id]);
  if (!rows[0]) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }
  res.json({ data: toLead(rows[0]) });
});

// POST /api/leads -> create a lead (public form)
leadsRouter.post("/", async (req, res) => {
  const parsed = createLeadSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: fieldErrors(parsed.error) });
    return;
  }
  const { name, email, message } = parsed.data;
  const { rows } = await pool.query<LeadRow>(
    `INSERT INTO leads (name, email, message) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
    [name, email, message],
  );
  res.status(201).json({ data: toLead(rows[0]) });
});

// PATCH /api/leads/:id -> update status
leadsRouter.patch("/:id", async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const parsed = updateLeadSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: fieldErrors(parsed.error) });
    return;
  }
  const { rows } = await pool.query<LeadRow>(
    `UPDATE leads SET status = $1 WHERE id = $2 RETURNING ${COLUMNS}`,
    [parsed.data.status, id],
  );
  if (!rows[0]) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }
  res.json({ data: toLead(rows[0]) });
});

// DELETE /api/leads/:id -> delete a lead
leadsRouter.delete("/:id", async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const { rowCount } = await pool.query("DELETE FROM leads WHERE id = $1", [id]);
  if (!rowCount) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }
  res.status(204).send();
});
