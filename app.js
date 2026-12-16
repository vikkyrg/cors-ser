const express = require("express");
const cors = require("cors");
const { createCorsOptions } = require("./config/corsOptions");
const productRoutes = require("./routes/productRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const createApp = (env = process.env) => {
  const app = express();
  const corsMiddleware = cors(createCorsOptions(env));

  app.use(corsMiddleware);
  app.options("*", corsMiddleware);
  app.use(express.json());

  app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", message: "API is running" });
  });

  app.use("/api/products", productRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

module.exports = createApp;
