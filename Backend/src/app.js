
import http from "http";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import morgan from "morgan";

import { createProxyMiddleware } from "http-proxy-middleware";

// Swagger imports
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";

import routes from "./routes/index.js";

const app = express();

// 1. CORS Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      const configuredOrigins = (
        process.env.FRONTEND_URL || "http://localhost:5173"
      )
        .split(",")
        .map((url) => url.trim());

      const isLocalDevelopmentOrigin =
        process.env.NODE_ENV !== "production" &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");

      callback(
        null,
        !origin ||
          configuredOrigins.includes(origin) ||
          isLocalDevelopmentOrigin
      );
    },
    credentials: true,
  })
);


// 2. Saved Card Microservice Proxy
app.use(
  createProxyMiddleware({
    pathFilter: (pathname) =>
      pathname.startsWith("/api/learner/saveCard"),

    target: "http://localhost:4000",
    changeOrigin: true,
  })
);

// 3. General Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

// 4. Static Uploads Folder
app.use(
  "/uploads",
  express.static(path.join(import.meta.dirname, "..", "uploads"))
);

// 5. Swagger Documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// 6. All Existing API Routes
app.use("/api", routes);

// 7. HTTP Server
const server = http.createServer(app);

export default server;
