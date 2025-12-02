import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /api/sales  → lista todas las ventas
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, folio, cliente, fecha, total, pagado FROM ventas ORDER BY fecha DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error al obtener ventas:", err);
    res.status(500).json({ ok: false, message: "Error al obtener ventas" });
  }
});

// POST /api/sales  → guarda una venta
router.post("/", async (req, res) => {
  const { folio, cliente, fecha, total, pagado } = req.body;

  try {
    // 🔧 Convertir fecha ISO (2025-11-19T21:41:19.025Z) → formato MySQL (2025-11-19 21:41:19)
    let fechaMysql = fecha;
    if (fechaMysql) {
      fechaMysql = fechaMysql.replace("T", " ").replace("Z", "").slice(0, 19);
    }

    const [result] = await pool.query(
      "INSERT INTO ventas (folio, cliente, fecha, total, pagado) VALUES (?, ?, ?, ?, ?)",
      [folio, cliente, fechaMysql, total, pagado ? 1 : 0]
    );

    res.status(201).json({
      ok: true,
      id: result.insertId,
    });
  } catch (err) {
    console.error("Error al insertar venta:", err);
    res.status(500).json({ ok: false, message: "Error al guardar venta" });
  }
});

// PUT /api/sales/:folio/pay  → marcar venta como pagada
router.put('/:folio/pay', async (req, res) => {
  const { folio } = req.params;
  try {
    const [result] = await pool.query(
      'UPDATE ventas SET pagado = 1 WHERE folio = ?',
      [folio]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: 'Venta no encontrada' });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('Error al marcar venta pagada:', err);
    res.status(500).json({ ok: false, message: 'Error al actualizar venta' });
  }
});

export default router;
