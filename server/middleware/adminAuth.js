const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "stroyservis-admin";

module.exports = function adminAuth(req, res, next) {
  const token = req.headers["x-admin-token"] || req.query.token;
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: "Доступ запрещён" });
  }
  next();
};