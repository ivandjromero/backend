// src/routes/items.routes.js
import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /api/items  → lista de artículos
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nombre, unidad, precio, stock FROM items ORDER BY id"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error GET /items:", err);
    res.status(500).json({ ok: false, message: "Error al obtener items" });
  }
});

// POST /api/items  → crear artículo nuevo
router.post("/", async (req, res) => {
  const { id, nombre, unidad, precio, stock } = req.body;
  try {
    await pool.query(
      "INSERT INTO items (id, nombre, unidad, precio, stock) VALUES (?,?,?,?,?)",
      [id, nombre, unidad, precio, stock]
    );
    res.status(201).json({ ok: true, message: "Artículo creado" });
  } catch (err) {
    console.error("Error POST /items:", err);
    res.status(500).json({ ok: false, message: "Error al crear artículo" });
  }
});

// PUT /api/items/:id  → actualizar artículo existente
router.put("/:id", async (req, res) => {
  const { id } = req.params;             // id original
  const { nombre, unidad, precio, stock } = req.body;

  try {
    const [result] = await pool.query(
      "UPDATE items SET nombre = ?, unidad = ?, precio = ?, stock = ? WHERE id = ?",
      [nombre, unidad, precio, stock, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: "Artículo no encontrado" });
    }

    res.json({ ok: true, message: "Artículo actualizado" });
  } catch (err) {
    console.error("Error PUT /items/:id:", err);
    res.status(500).json({ ok: false, message: "Error al actualizar artículo" });
  }
});

// DELETE /api/items/:id  → borrar artículo
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM items WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: "Artículo no encontrado" });
    }

    res.json({ ok: true, message: "Artículo eliminado" });
  } catch (err) {
    console.error("Error DELETE /items/:id:", err);
    res.status(500).json({ ok: false, message: "Error al eliminar artículo" });
  }
});

export default router;
