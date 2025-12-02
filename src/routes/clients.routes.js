// src/routes/clients.routes.js
import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/**
 * GET /api/clients
 * Regresa todos los clientes
 */
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nombre, rfc, contacto FROM clients ORDER BY nombre ASC"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error al obtener clientes:", err);
    res.status(500).json({ ok: false, message: "Error al obtener clientes" });
  }
});

/**
 * POST /api/clients
 * Crea un cliente nuevo
 */
router.post("/", async (req, res) => {
  const { id, nombre, rfc, contacto } = req.body;

  if (!id || !nombre) {
    return res
      .status(400)
      .json({ ok: false, message: "id y nombre son requeridos" });
  }

  try {
    await pool.query(
      "INSERT INTO clients (id, nombre, rfc, contacto) VALUES (?, ?, ?, ?)",
      [id, nombre, rfc || null, contacto || null]
    );

    res.status(201).json({ ok: true, id });
  } catch (err) {
    console.error("Error al insertar cliente:", err);
    res.status(500).json({ ok: false, message: "Error al guardar cliente" });
  }
});

/**
 * PUT /api/clients/:id
 * Actualiza un cliente existente
 */
router.put("/:id", async (req, res) => {
  const id = req.params.id;
  const { nombre, rfc, contacto } = req.body;

  try {
    const [result] = await pool.query(
      "UPDATE clients SET nombre = ?, rfc = ?, contacto = ? WHERE id = ?",
      [nombre, rfc || null, contacto || null, id]
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, message: "Cliente no encontrado" });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error("Error al actualizar cliente:", err);
    res.status(500).json({ ok: false, message: "Error al actualizar cliente" });
  }
});

/**
 * DELETE /api/clients/:id
 * Borra un cliente
 */
router.delete("/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const [result] = await pool.query("DELETE FROM clients WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, message: "Cliente no encontrado" });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error("Error al borrar cliente:", err);
    res.status(500).json({ ok: false, message: "Error al borrar cliente" });
  }
});

export default router;
