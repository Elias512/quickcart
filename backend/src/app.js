
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const productRoutes = require("./routes/productRoutes");
const checkoutRoutes = require("./routes/checkoutRoutes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    application: "QuickCart API",
    status: "healthy"
  });
});

app.use("/api/products", productRoutes);
app.use("/api/checkout", checkoutRoutes);

module.exports = app;
