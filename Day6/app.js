import express from "express";
import bookRoutes from "./routes/bookRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import * as database from "./config/database.js";

const app = express();
app.use(express.json());
app.use("/books", bookRoutes);
app.use("/api/auth", authRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: "Dữ liệu không hợp lệ" });
  }
  console.error(error.name);
  res.status(500).json({ error: "Internal server error" });
});

async function start() {
  try {
    if (!process.env.JWT_SECRET) throw new Error("Thiếu JWT_SECRET");
    await database.connect();
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log("Server đang chạy ở port", port));
  } catch (error) {
    console.error("Chưa khởi động được server:", error.message);
    process.exitCode = 1;
  }
}

start();