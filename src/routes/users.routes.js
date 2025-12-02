// src/routes/users.routes.js
import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/**
 * GET /api/users
 * Devuelve todos los usuarios (para el módulo de Usuarios en el ERP)
 */
router.get("/users", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, username, password, role FROM users"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error al obtener usuarios:", err);
    res.status(500).json({ message: "Error al obtener usuarios" });
  }
});

/**
 * POST /api/users
 * Crea un nuevo usuario.
 * Espera { username, password, role? }
 * - Si no mandas role, se fuerza a 'user'
 */
router.post("/users", async (req, res) => {
  try {
    console.log("Body recibido en POST /api/users:", req.body);

    let { username, password, role } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "username y password son requeridos" });
    }

    // Para tu prototipo: todos los que se registran desde el login son 'user'
    if (!role) {
      role = "user";
    }

    // IMPORTANTE: columnas deben coincidir con la tabla:
    // id, username, password, role
    const [result] = await pool.query(
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      [username, password, role]
    );

    console.log("Usuario insertado con id:", result.insertId);

    res.status(201).json({
      id: result.insertId,
      username,
      password,
      role,
    });
  } catch (err) {
    console.error("Error al registrar usuario en DB:", err);
    res
      .status(500)
      .json({ message: "Error al registrar usuario en servidor", error: err.message });
  }
});

/**
 * DELETE /api/users/:id
 * Borra un usuario desde el módulo de Usuarios
 */
router.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query("DELETE FROM users WHERE id = ?", [id]);
    console.log("DELETE users, filas afectadas:", result.affectedRows);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error("Error al borrar usuario:", err);
    res.status(500).json({ message: "Error al borrar usuario" });
  }
});

export default router;
