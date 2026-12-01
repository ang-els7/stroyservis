(function () {
  const typesEl = document.getElementById("repairTypes");
  const worksEl = document.getElementById("repairWorks");
  const areaEl = document.getElementById("repairArea");
  const resultEl = document.getElementById("repairResult");
  if (!typesEl || !worksEl) return;

  let selectedType = null;

  typesEl.innerHTML = REPAIR_TYPES.map(t => `
    <button type="button" class="chip" data-type="${t.id}">${t.name}</button>
  `).join("");

  typesEl.querySelectorAll(".chip").forEach(btn => {
    btn.addEventListener("click", () => {
      typesEl.querySelectorAll(".chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedType = btn.dataset.type;
      recalc();
    });
  });

  worksEl.innerHTML = REPAIR_WORKS.map(w => `
    <label class="option-item">
      <input type="checkbox" name="work" value="${w.id}" />
      <span class="option-body">
        <strong>${w.name}</strong>
        <span class="muted">${formatPrice(w.pricePerM2)}/м²</span>
      </span>
    </label>
  `).join("");

  worksEl.querySelectorAll('input[name="work"]').forEach(input => {
    input.addEventListener("change", recalc);
  });

  areaEl.addEventListener("input", recalc);

  function recalc() {
    const area = Number(areaEl.value) || 0;
    const workIds = Array.from(worksEl.querySelectorAll('input[name="work"]:checked')).map(i => i.value);

    if (area <= 0 || workIds.length === 0) {
      resultEl.innerHTML = `<p class="muted">Укажите площадь и выберите хотя бы один вид работ.</p>`;
      return;
    }

    try {
      const result = calcRepairCost({ area, workIds });
      resultEl.innerHTML = `
        <h3>Предварительная стоимость ремонта</h3>
        <p class="muted">${selectedType ? "Направление: " + (REPAIR_TYPES.find(t => t.id === selectedType)?.name || "") + ". " : ""}Площадь: ${result.area} м²</p>
        <ul class="works-breakdown">
          ${result.works.map(w => `<li>${w.name}: ${formatPrice(w.sum)}</li>`).join("")}
        </ul>
        <p class="summary-total">Итого: <strong>${formatPrice(result.total)}</strong></p>
        <p class="muted small">Расчёт предварительный. Точная стоимость — после заявки.</p>
      `;
      resultEl.innerHTML += `
        <a class="btn btn-primary" href="request.html?repair=1&area=${result.area}&works=${workIds.join(",")}">Отправить заявку</a>
      `;
    } catch (e) {
      resultEl.innerHTML = `<p class="muted">${e.message}</p>`;
    }
  }
})();