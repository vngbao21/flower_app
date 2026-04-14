import "dotenv/config";
import cors from "cors";
import express from "express";
import adminProductsRouter from "./routes/adminProducts.js";
import categoriesRouter from "./routes/categories.js";
import ordersRouter from "./routes/orders.js";
import productsRouter from "./routes/products.js";

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/admin/products", adminProductsRouter);
app.use("/api/orders", ordersRouter);

app.use((error, _req, res, _next) => {
  console.error(error);

  const isPrismaConnectionError =
    typeof error?.message === "string" &&
    (error.message.includes("Can't reach database server") ||
      error.message.includes("Server was not found") ||
      error.message.includes("ConnectionError"));

  if (isPrismaConnectionError) {
    res.status(503).json({
      message: "Database is unavailable. Start PostgreSQL and try again."
    });
    return;
  }

  res.status(500).json({
    message: "Internal server error"
  });
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
