import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/**
 * GET /api/items
 * Lista todos los artículos del inventario
 */
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nombre, unidad, precio, stock FROM items ORDER BY id"
    );
    res.json(rows); // ← devuelve lista de objetos
  } catch (err) {
    console.error("Error al obtener items:", err);
    res.status(500).json({ ok: false, message: "Error al obtener inventario" });
  }
});

/**
 * POST /api/items
 * Crear un nuevo artículo
 */
router.post("/", async (req, res) => {
  const { id, nombre, unidad, precio, stock } = req.body;

  if (!id || !nombre) {
    return res
      .status(400)
      .json({ ok: false, message: "El id y nombre son obligatorios" });
  }

  try {
    await pool.query(
      "INSERT INTO items (id, nombre, unidad, precio, stock) VALUES (?,?,?,?,?)",
      [id, nombre, unidad || "", precio || 0, stock || 0]
    );

    res.status(201).json({ ok: true, message: "Artículo creado" });
  } catch (err) {
    console.error("Error al crear item:", err);
    res.status(500).json({ ok: false, message: "Error al crear artículo" });
  }
});

/**
 * PUT /api/items/:id
 * Actualizar un artículo
 */
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { nombre, unidad, precio, stock } = req.body;

  try {
    await pool.query(
      "UPDATE items SET nombre=?, unidad=?, precio=?, stock=? WHERE id=?",
      [nombre, unidad || "", precio || 0, stock || 0, id]
    );

    res.json({ ok: true, message: "Artículo actualizado" });
  } catch (err) {
    console.error("Error al actualizar item:", err);
    res.status(500).json({ ok: false, message: "Error al actualizar artículo" });
  }
});

/**
 * DELETE /api/items/:id
 * Eliminar artículo
 */
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM items WHERE id=?", [id]);
    res.json({ ok: true, message: "Artículo eliminado" });
  } catch (err) {
    console.error("Error al borrar item:", err);
    res.status(500).json({ ok: false, message: "Error al borrar artículo" });
  }
});

export default router;
