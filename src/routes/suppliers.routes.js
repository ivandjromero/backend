// src/routes/suppliers.routes.js
import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /api/suppliers  → lista de proveedores
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM suppliers");
    res.json(rows);
  } catch (err) {
    console.error("Error al obtener proveedores:", err);
    res.status(500).json({ message: "Error al obtener proveedores" });
  }
});

// POST /api/suppliers  → nuevo proveedor
router.post("/", async (req, res) => {
  try {
    const { id, nombre } = req.body;

    if (!nombre) {
      return res.status(400).json({ message: "Nombre requerido" });
    }

    // si no mandan id, se genera uno tipo PROV-123456
    let finalId = id;
    if (!finalId) {
      finalId = "PROV-" + Date.now().toString().slice(-6);
    }

    await pool.query(
      "INSERT INTO suppliers (id, nombre) VALUES (?, ?)",
      [finalId, nombre]
    );

    res.status(201).json({ id: finalId, nombre });
  } catch (err) {
    console.error("Error al crear proveedor:", err);
    res.status(500).json({ message: "Error al crear proveedor" });
  }
});

// PUT /api/suppliers/:id  → actualizar nombre
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;

    if (!nombre) {
      return res.status(400).json({ message: "Nombre requerido" });
    }

    await pool.query(
      "UPDATE suppliers SET nombre = ? WHERE id = ?",
      [nombre, id]
    );

    res.json({ id, nombre });
  } catch (err) {
    console.error("Error al actualizar proveedor:", err);
    res.status(500).json({ message: "Error al actualizar proveedor" });
  }
});

// DELETE /api/suppliers/:id  → borrar proveedor
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM suppliers WHERE id = ?", [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error("Error al borrar proveedor:", err);
    res.status(500).json({ message: "Error al borrar proveedor" });
  }
});

export default router;
