import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRouter from "./routes/auth.routes.js";
import itemsRouter from "./routes/items.routes.js";
import salesRouter from "./routes/sales.routes.js";
import buysRouter from "./routes/buys.routes.js";
import clientsRoutes from "./routes/clients.routes.js";
import usersRoutes from "./routes/users.routes.js";  
import suppliersRoutes from "./routes/suppliers.routes.js";


dotenv.config();
const app = express();

// 🔥 Logger para ver todas las peticiones
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(cors());
app.use(express.json());

// Rutas
app.use("/api/auth", authRouter);
app.use("/api/items", itemsRouter);
app.use("/api/sales", salesRouter);
app.use("/api/buys", buysRouter);
app.use("/api/clients", clientsRoutes);
app.use("/api", usersRoutes);   //  Usa prefijo /api/users (más limpio)
app.use("/api/suppliers", suppliersRoutes);

// Ruta de prueba
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Servidor ERP Serviacero corriendo en http://localhost:${port}`);
});
