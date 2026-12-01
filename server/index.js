const express = require("express");
const path = require("path");
const cors = require("cors");

const requestsRouter = require("./routes/requests");
const estimateRouter = require("./routes/estimate");
const adminRouter = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/api/requests", requestsRouter);
app.use("/api/estimate", estimateRouter);
app.use("/api/admin", adminRouter);

app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "admin.html"));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Внутренняя ошибка сервера" });
});

app.listen(PORT, () => {
  console.log(`СтройСервис server: http://localhost:${PORT}`);
});