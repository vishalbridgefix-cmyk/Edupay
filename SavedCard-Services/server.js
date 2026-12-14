
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import connectToDb from "./src/config/db.js";

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectToDb();

    app.listen(PORT, "0.0.0.0", () => {
      console.log("Saved Card Service Started", {
        port: PORT,
        env: process.env.NODE_ENV,
      });
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
