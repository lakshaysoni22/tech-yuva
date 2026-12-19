import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { createApp, getGeminiClient } from "./src/server/app.ts";
import { isDbConfigured } from "./src/db/index.ts";
import { seedKnowledgeBase } from "./src/db/rag.ts";
import { seedCMSDatabase } from "./src/db/seedCMS.ts";

dotenv.config();

const ROOT_DIR = process.cwd();
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = createApp();

  // Frontend integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in DEVELOPMENT mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode serving built files...");
    const distPath = path.join(ROOT_DIR, "dist");
    app.use(
      express.static(distPath, {
        etag: true,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else if (/\.(webp|jpe?g|png|ico|woff2?|mp4)$/i.test(filePath)) {
            res.setHeader("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
          } else if (filePath.endsWith("index.html")) {
            res.setHeader("Cache-Control", "no-cache");
          }
        },
      })
    );
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Tech Yuva] Server listening on port ${PORT} (http://localhost:${PORT})`);
    // Non-blocking background seeding so boot / health checks respond immediately.
    if (isDbConfigured() && process.env.SEED_ON_BOOT !== "false") {
      void (async () => {
        try {
          await seedKnowledgeBase(getGeminiClient());
        } catch (err) {
          console.error("Failed to bootstrap RAG seeder:", err);
        }
        try {
          await seedCMSDatabase();
        } catch (err) {
          console.error("Failed to bootstrap CMS seeder:", err);
        }
      })();
    }
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
