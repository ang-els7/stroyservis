const express = require("express");
const db = require("../db");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();
router.use(adminAuth);

router.get("/requests", (req, res) => {
  const status = req.query.status;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = 20;
  const offset = (page - 1) * limit;

  const where = status && ["new", "in_progress", "done"].includes(status) ? "WHERE status = ?" : "";
  const params = status ? [status] : [];

  const total = db.prepare(`SELECT COUNT(*) AS c FROM requests ${where}`).get(...params).c;
  const rows = db.prepare(`
    SELECT * FROM requests ${where}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  res.json({
    total,
    page,
    pages: Math.ceil(total / limit),
    items: rows.map(r => ({
      ...r,
      payload: JSON.parse(r.payload)
    }))
  });
});

router.get("/requests/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM requests WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Заявка не найдена" });
  res.json({ ...row, payload: JSON.parse(row.payload) });
});

router.patch("/requests/:id/status", (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["new", "in_progress", "done"].includes(status)) {
      return res.status(400).json({ error: "Недопустимый статус" });
    }
    const row = db.prepare("SELECT * FROM requests WHERE id = ?").get(req.params.id);
    if (!row) return res.status(404).json({ error: "Заявка не найдена" });
    if (row.status === status) return res.json({ id: row.id, status });

    const tx = db.transaction(() => {
      db.prepare("UPDATE requests SET status = ?, updated_at = datetime('now') WHERE id = ?")
        .run(status, row.id);
      db.prepare("INSERT INTO request_status_log (request_id, old_status, new_status) VALUES (?, ?, ?)")
        .run(row.id, row.status, status);
    });
    tx();
    res.json({ id: row.id, status });
  } catch (e) { next(e); }
});

router.get("/stats", (req, res) => {
  const byStatus = db.prepare("SELECT status, COUNT(*) AS c FROM requests GROUP BY status").all();
  const total = db.prepare("SELECT COUNT(*) AS c FROM requests").get().c;
  res.json({ total, byStatus });
});

module.exports = router;