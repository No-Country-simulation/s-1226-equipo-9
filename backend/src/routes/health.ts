import { Router, Request, Response } from "express";
import pool from "../db";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT 1");
    if (result.rows.length > 0) {
      res.status(200).json({
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(503).json({
        status: "degraded",
        database: "disconnected",
        error: "No rows returned from the database",
        timestamp: new Date().toISOString(),
      });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(503).json({
      status: "degraded",
      database: "disconnected",
      error: message,
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;