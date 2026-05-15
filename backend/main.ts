import express from "express";
import cors from "cors";
import { settings } from "./core/settings";
import { setupLogging } from "./core/logging";

export const createApp = () => {
  const app = express();

  // Foundation Configuration
  app.use(cors());
  app.use(express.json());
  
  // Initialize Logging
  setupLogging(app);

  // Health Endpoint (Step 2 requirement)
  app.get("/health", (req, res) => {
    res.json({
      status: "operational",
      version: "1.0.0",
      environment: settings.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  });

  return app;
};
