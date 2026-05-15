import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import { createApp } from "./backend/main";
import { initDb } from "./backend/core/db";
import apiRoutes from "./backend/api";
import { createServer as createViteServer } from "vite";
import express from "express";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function bootstrap() {
  // Initialize Database
  initDb();

  // Create Application instance
  const app = createApp();

  // Bind API Routes
  app.use("/api", apiRoutes);

  // Vite Middleware for SPA support
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[RegIntel] Enterprise Terminal running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error("Failed to bootstrap application:", err);
  process.exit(1);
});

