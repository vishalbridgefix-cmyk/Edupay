import http from "http";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import morgan from "morgan";

//Swagger import
import swaggerUi from 'swagger-ui-express'
import swaggerSpec from "./config/swagger.js";

import routes from "./routes/index.js";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: (origin, callback) => {
      const configuredOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
        .split(",")
        .map((url) => url.trim());
      const isLocalDevelopmentOrigin =
        process.env.NODE_ENV !== "production" &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");

      callback(
        null,
        !origin || configuredOrigins.includes(origin) || isLocalDevelopmentOrigin,
      );
    },
    credentials: true,
  })
);
app.use(morgan("dev"));

// Static uploads folder
app.use("/uploads", express.static(path.join(import.meta.dirname, "..", "uploads")));

//for swagger docs
app.use("/api-docs",swaggerUi.serve,swaggerUi.setup(swaggerSpec))

// All API Routes
app.use("/api", routes);

// HTTP Server
const server = http.createServer(app);

export default server;
