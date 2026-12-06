(function () {
  const form = document.getElementById("requestForm");
  const errorsEl = document.getElementById("formErrors");
  const successEl = document.getElementById("successBlock");
  const requestIdEl = document.getElementById("requestId");
  const summaryEl = document.getElementById("summary");
  const submitBtn = form?.querySelector('button[type="submit"]');
  if (!form) return;

  const pdfBtn = document.getElementById("downloadPdfBtn");

  const params = new URLSearchParams(location.search);
  const payload = {};

  if (params.get("project")) {
    payload.type = "construction";
    payload.projectId = params.get("project");
    payload.packageId = params.get("package") || "basic";
    payload.materialId = params.get("material") || "gas";
    payload.optionIds = (params.get("options") || "").split(",").filter(Boolean);
  } else if (params.get("repair")) {
    payload.type = "repair";
    payload.area = Number(params.get("area")) || 0;
    payload.workIds = (params.get("works") || "").split(",").filter(Boolean);
  }

  function renderSummary(estimate) {
    if (!estimate) {
      summaryEl.innerHTML = `<h3>Параметры заявки</h3><p class="muted">Параметры не переданы. Вернитесь в конфигуратор или калькулятор.</p>`;
      return;
    }
    summaryEl.innerHTML = `
      <h3>Предварительный расчёт</h3>
      <dl class="summary-list">
        ${estimate.lines.map(l => `<div><dt>${l.label}</dt><dd>${formatPrice(l.amount)}</dd></div>`).join("")}
      </dl>
      <p class="summary-total">Итого: <strong>${formatPrice(estimate.total)}</strong></p>
      <p class="muted small">${estimate.disclaimer}</p>
    `;
  }

  let clientEstimate = null;
  try {
    if (payload.type === "construction") {
      const r = calcConstructionCost(payload);
      clientEstimate = {
        lines: [
          { label: r.breakdown.project, amount: r.base },
          { label: "Комплектация", amount: r.packageCost - r.base },
          { label: `Материал (${r.breakdown.material})`, amount: r.materialCost },
          ...r.breakdown.options.map(o => ({ label: o, amount: OPTIONS.find(x => x.name === o)?.price || 0 }))
        ],
        total: r.total,
        disclaimer: "Расчёт предварительный."
      };
    } else if (payload.type === "repair") {
      const r = calcRepairCost(payload);
      clientEstimate = {
        lines: r.works.map(w => ({ label: w.name, amount: w.sum })),
        total: r.total,
        disclaimer: "Расчёт предварительный."
      };
    }
  } catch (e) {  }
  renderSummary(clientEstimate);

  function showErrors(list) {
    errorsEl.hidden = false;
    errorsEl.innerHTML = `<ul>${list.map(e => `<li>${e}</li>`).join("")}</ul>`;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorsEl.hidden = true;

    const fd = new FormData(form);
    const body = {
      client_name: fd.get("client_name"),
      client_phone: fd.get("client_phone"),
      client_email: fd.get("client_email") || undefined,
      comment: fd.get("comment") || undefined,
      payload
    };

    submitBtn.disabled = true;
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) {
        showErrors(data.details || [data.error || "Не удалось отправить заявку"]);
        return;
      }
      form.hidden = true;
      summaryEl.hidden = true;
      successEl.hidden = false;
      requestIdEl.textContent = data.id;
      renderSummary(data.estimate);
    } catch (err) {
      showErrors(["Сеть недоступна. Попробуйте позже."]);
    } finally {
      submitBtn.disabled = false;
    }
  });
  if (pdfBtn) {
    pdfBtn.addEventListener("click", async () => {
      if (!payload || !payload.type) {
        alert("Параметры расчёта не переданы. Вернитесь в конфигуратор или калькулятор.");
        return;
      }
      pdfBtn.disabled = true;
      try {
        const res = await fetch("/api/estimate/pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          alert(data.error || "Не удалось сформировать PDF");
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "estimate.pdf";
        a.click();
        URL.revokeObjectURL(url);
      } catch (e) {
        alert("Сеть недоступна. Попробуйте позже.");
      } finally {
        pdfBtn.disabled = false;
      }
    });
  }
})();