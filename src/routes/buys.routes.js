import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/* ============================================================
   GET /api/buys  → lista todas las compras
   ============================================================ */
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, folio, proveedor, fecha, total, pagada FROM compras ORDER BY fecha DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error al obtener compras:", err);
    res.status(500).json({ ok: false, message: "Error al obtener compras" });
  }
});

/* ============================================================
   POST /api/buys → guarda una compra
   (conversión automática de fecha para MySQL)
   ============================================================ */
router.post("/", async (req, res) => {
  const { folio, proveedor, fecha, total, pagada } = req.body;

  try {
    // Convertir fecha ISO → formato compatible con MySQL DATETIME
    const fechaJS = fecha ? new Date(fecha) : new Date();

    const pad = (n) => String(n).padStart(2, "0");
    const fechaSQL = `${fechaJS.getFullYear()}-${pad(fechaJS.getMonth() + 1)}-${pad(fechaJS.getDate())} ${pad(
      fechaJS.getHours()
    )}:${pad(fechaJS.getMinutes())}:${pad(fechaJS.getSeconds())}`;

    const [result] = await pool.query(
      "INSERT INTO compras (folio, proveedor, fecha, total, pagada) VALUES (?, ?, ?, ?, ?)",
      [folio, proveedor, fechaSQL, total, pagada ? 1 : 0]
    );

    res.status(201).json({
      ok: true,
      id: result.insertId,
    });
  } catch (err) {
    console.error("Error al insertar compra:", err);
    res.status(500).json({ ok: false, message: "Error al guardar compra" });
  }
});

// PUT /api/buys/:folio/pay  → marcar compra como pagada
router.put('/:folio/pay', async (req, res) => {
    const { folio } = req.params;
    try {
      const [result] = await pool.query(
        'UPDATE compras SET pagada = 1 WHERE folio = ?',
        [folio]
      );
  
      if (result.affectedRows === 0) {
        return res.status(404).json({ ok: false, message: 'Compra no encontrada' });
      }
  
      res.json({ ok: true });
    } catch (err) {
      console.error('Error al marcar compra pagada:', err);
      res.status(500).json({ ok: false, message: 'Error al actualizar compra' });
    }
  });
  
export default router;
