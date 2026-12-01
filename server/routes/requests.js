const express = require("express");
const db = require("../db");
const { buildEstimate } = require("../services/estimate");

const router = express.Router();

function validateContact(body) {
  const errors = [];
  if (!body.client_name || body.client_name.trim().length < 2) errors.push("Укажите имя (минимум 2 символа)");
  const phone = (body.client_phone || "").replace(/[^\d+]/g, "");
  if (phone.length < 10) errors.push("Укажите корректный телефон");
  if (body.client_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.client_email)) {
    errors.push("Некорректный email");
  }
  if (!body.payload || !body.payload.type) errors.push("Не указаны параметры расчёта");
  return errors;
}

router.post("/", (req, res, next) => {
  try {
    const errors = validateContact(req.body);
    if (errors.length) {
      return res.status(400).json({ error: "Ошибки валидации", details: errors });
    }

    const estimate = buildEstimate(req.body.payload);

    const stmt = db.prepare(`
      INSERT INTO requests (type, client_name, client_phone, client_email, comment, payload, estimate_total, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'new')
    `);
    const info = stmt.run(
      req.body.payload.type,
      req.body.client_name.trim(),
      req.body.client_phone.trim(),
      req.body.client_email?.trim() || null,
      req.body.comment?.trim() || null,
      JSON.stringify(req.body.payload),
      estimate.total
    );

    const request = db.prepare("SELECT * FROM requests WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json({ id: request.id, status: request.status, estimate });
  } catch (e) { next(e); }
});

module.exports = router;