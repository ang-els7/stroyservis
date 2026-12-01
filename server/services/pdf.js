const PDFDocument = require("pdfkit");
const path = require("path");

function formatPrice(v) {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(v);
}

function streamEstimatePdf(res, estimate, requestMeta = {}) {
  const doc = new PDFDocument({ margin: 50, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="estimate-${Date.now()}.pdf"`);
  doc.pipe(res);

  const fontPath = path.join(__dirname, "..", "fonts", "DejaVuSans.ttf");
  doc.registerFont("main", fontPath);
  doc.font("main");

  const pageWidth = doc.page.width;
  const margin = 50;
  const contentWidth = pageWidth - margin * 2;

  doc.fontSize(20).fillColor("#1f4e79").text("СтройСервис", margin, 50);
  doc.moveDown(0.2);
  doc.fontSize(14).fillColor("#1c2733").text("Предварительная смета");
  doc.moveDown(0.5);
  
  doc.fontSize(10).fillColor("#6b7a89")
     .text(`Дата: ${new Date().toLocaleDateString("ru-RU")}`);
  if (requestMeta.clientName) doc.text(`Клиент: ${requestMeta.clientName}`);
  if (requestMeta.clientPhone) doc.text(`Телефон: ${requestMeta.clientPhone}`);
  
  doc.moveDown(1.5);

  doc.fontSize(12).fillColor("#1f4e79").text("Состав расчёта");
  doc.moveDown(0.5);

  doc.fontSize(10).fillColor("#1c2733");
  estimate.lines.forEach(line => {
    const y = doc.y;

    doc.text(line.label, margin, y, { width: contentWidth - 150, align: "left" });
  
    doc.text(formatPrice(line.amount), pageWidth - margin - 120, y, { width: 120, align: "right" });
    
    doc.moveDown(0.5);
  });

  doc.moveDown(0.5);
  const lineY = doc.y;
  doc.moveTo(margin, lineY).lineTo(pageWidth - margin, lineY).strokeColor("#d5dee6").stroke();
  doc.moveDown(0.8);

  doc.fontSize(14).fillColor("#1f4e79");
  const totalY = doc.y;
  doc.text("Итого:", margin, totalY);
  doc.fillColor("#1c2733").text(formatPrice(estimate.total), pageWidth - margin - 120, totalY, { width: 120, align: "right" });

  const disclaimerY = doc.page.height - 100;
  doc.fontSize(9).fillColor("#6b7a89")
     .text(estimate.disclaimer, margin, disclaimerY, { width: contentWidth });
  
  doc.moveDown(0.5);
  doc.fontSize(9).fillColor("#6b7a89")
     .text("Документ сформирован автоматически на сайте «СтройСервис».", margin, doc.y, { width: contentWidth });

  doc.end();
}

module.exports = { streamEstimatePdf };