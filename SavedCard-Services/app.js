import express from "express";
import cors from "cors";
import saveCardRoutes from "./src/routes/saveCard.routes.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Saved Card Service is running",
  });
});

// Saved Card Routes
app.use("/api/learner/saveCard", saveCardRoutes);

export default app;
