const express = require("express");
const productRoutes = require("./routes/productRoutes");

const app = express();
app.use(express.json());
app.use("/products", productRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log("Products API (5.2) đang chạy ở port", port);
});
