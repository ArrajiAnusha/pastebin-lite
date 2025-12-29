const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const { v4: uuidv4 } = require("uuid");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

const db = new sqlite3.Database("./pastes.db");

db.run(`CREATE TABLE IF NOT EXISTS pastes (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  expires_at INTEGER,
  remaining_views INTEGER
)`);

function now(req) {
  if (process.env.TEST_MODE === "1" && req.headers["x-test-now-ms"]) {
    return parseInt(req.headers["x-test-now-ms"]);
  }
  return Date.now();
}

app.get("/api/healthz", (req, res) => {
  res.json({ ok: true });
});

app.post("/api/pastes", (req, res) => {
  const { content, ttl_seconds, max_views } = req.body;

  if (!content || content.trim() === "") {
    return res.status(400).json({ error: "Content required" });
  }

  const id = uuidv4();
  const expires_at = ttl_seconds ? now(req) + ttl_seconds * 1000 : null;
  const views = max_views || null;

  db.run(
    "INSERT INTO pastes VALUES (?, ?, ?, ?)",
    [id, content, expires_at, views],
    () => {
      res.json({
        id,
        url: `http://localhost:${PORT}/p/${id}`
      });
    }
  );
});

app.get("/api/pastes/:id", (req, res) => {
  db.get("SELECT * FROM pastes WHERE id=?", [req.params.id], (err, row) => {
    if (!row) return res.status(404).json({ error: "Not found" });

    if (row.expires_at && now(req) > row.expires_at) {
      return res.status(404).json({ error: "Expired" });
    }

    if (row.remaining_views !== null) {
      if (row.remaining_views <= 0) {
        return res.status(404).json({ error: "View limit reached" });
      }
      db.run(
        "UPDATE pastes SET remaining_views = remaining_views - 1 WHERE id=?",
        [req.params.id]
      );
    }

    res.json({
      content: row.content,
      remaining_views: row.remaining_views,
      expires_at: row.expires_at
        ? new Date(row.expires_at).toISOString()
        : null
    });
  });
});

app.get("/p/:id", (req, res) => {
  db.get("SELECT * FROM pastes WHERE id=?", [req.params.id], (err, row) => {
    if (!row) return res.status(404).send("Not Found");

    if (row.expires_at && now(req) > row.expires_at) {
      return res.status(404).send("Expired");
    }

    if (row.remaining_views !== null) {
      if (row.remaining_views <= 0) {
        return res.status(404).send("View limit reached");
      }
      db.run(
        "UPDATE pastes SET remaining_views = remaining_views - 1 WHERE id=?",
        [req.params.id]
      );
    }

    res.sendFile(path.join(__dirname, "public/view.html"));
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});