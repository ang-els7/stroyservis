const express = require("express");
const { buildEstimate } = require("../services/estimate");
const { streamEstimatePdf } = require("../services/pdf");

const router = express.Router();

router.post("/", (req, res, next) => {
  try {
    const estimate = buildEstimate(req.body);
    res.json(estimate);
  } catch (e) { next(e); }
});

router.post("/pdf", (req, res, next) => {
  try {
    const estimate = buildEstimate(req.body);
    const meta = {
      clientName: req.body.clientName,
      clientPhone: req.body.clientPhone
    };
    streamEstimatePdf(res, estimate, meta);
  } catch (e) { next(e); }
});

module.exports = router;