import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("coins.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS coins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    year TEXT,
    country TEXT,
    denomination TEXT,
    estimatedValue TEXT,
    description TEXT,
    imageUrl TEXT,
    dateAdded DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get("/api/coins", (req, res) => {
    const coins = db.prepare("SELECT * FROM coins ORDER BY dateAdded DESC").all();
    res.json(coins);
  });

  app.post("/api/coins", (req, res) => {
    const { name, year, country, denomination, estimatedValue, description, imageUrl } = req.body;
    const info = db.prepare(`
      INSERT INTO coins (name, year, country, denomination, estimatedValue, description, imageUrl)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, year, country, denomination, estimatedValue, description, imageUrl);
    
    const newCoin = db.prepare("SELECT * FROM coins WHERE id = ?").get(info.lastInsertRowid);
    res.json(newCoin);
  });

  app.delete("/api/coins/:id", (req, res) => {
    db.prepare("DELETE FROM coins WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
