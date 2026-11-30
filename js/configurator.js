(function () {
  const mainEl = document.getElementById("configuratorMain");
  const summaryEl = document.getElementById("summary");
  const stepsEl = document.getElementById("steps");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  if (!mainEl || !summaryEl) return;

  const state = {
    step: 1,
    projectId: null,
    packageId: PACKAGES[0].id,
    materialId: MATERIALS[0].id,
    optionIds: []
  };

  const params = new URLSearchParams(location.search);
  const preProject = params.get("project");
  if (preProject && PROJECTS.some(p => p.id === preProject)) {
    state.projectId = preProject;
  }

  const TOTAL_STEPS = 4;

  function renderSteps() {
    stepsEl.querySelectorAll(".step").forEach(el => {
      const n = Number(el.dataset.step);
      el.classList.toggle("active", n === state.step);
      el.classList.toggle("done", n < state.step);
    });
  }

  function renderStep() {
    renderSteps();
    if (state.step === 1) renderProjectStep();
    if (state.step === 2) renderPackageStep();
    if (state.step === 3) renderMaterialStep();
    if (state.step === 4) renderOptionsStep();
    renderSummary();
    prevBtn.disabled = state.step === 1;
    nextBtn.textContent = state.step === TOTAL_STEPS ? "Сформировать смету" : "Далее";
  }

  function renderProjectStep() {
    mainEl.innerHTML = `
      <h2>Выберите проект дома</h2>
      <div class="option-list">
        ${PROJECTS.map(p => `
          <label class="option-item ${state.projectId === p.id ? "selected" : ""}">
            <input type="radio" name="project" value="${p.id}" ${state.projectId === p.id ? "checked" : ""} />
            <span class="option-body">
              <strong>${p.name}</strong>
              <span class="muted">${p.area} м² · ${p.floors} эт. · от ${formatPrice(p.basePrice)}</span>
            </span>
          </label>
        `).join("")}
      </div>
    `;
    mainEl.querySelectorAll('input[name="project"]').forEach(input => {
      input.addEventListener("change", () => {
        state.projectId = input.value;
        renderStep();
      });
    });
  }

  function renderPackageStep() {
    mainEl.innerHTML = `
      <h2>Выберите комплектацию</h2>
      <div class="option-list">
        ${PACKAGES.map(pkg => `
          <label class="option-item ${state.packageId === pkg.id ? "selected" : ""}">
            <input type="radio" name="package" value="${pkg.id}" ${state.packageId === pkg.id ? "checked" : ""} />
            <span class="option-body">
              <strong>${pkg.name}</strong>
              <span class="muted">${pkg.description} · коэффициент ×${pkg.multiplier}</span>
            </span>
          </label>
        `).join("")}
      </div>
    `;
    mainEl.querySelectorAll('input[name="package"]').forEach(input => {
      input.addEventListener("change", () => {
        state.packageId = input.value;
        renderStep();
      });
    });
  }

  function renderMaterialStep() {
    mainEl.innerHTML = `
      <h2>Выберите материал стен</h2>
      <div class="option-list">
        ${MATERIALS.map(m => `
          <label class="option-item ${state.materialId === m.id ? "selected" : ""}">
            <input type="radio" name="material" value="${m.id}" ${state.materialId === m.id ? "checked" : ""} />
            <span class="option-body">
              <strong>${m.name}</strong>
              <span class="muted">${m.description} · ${formatPrice(m.pricePerM2)}/м²</span>
            </span>
          </label>
        `).join("")}
      </div>
    `;
    mainEl.querySelectorAll('input[name="material"]').forEach(input => {
      input.addEventListener("change", () => {
        state.materialId = input.value;
        renderStep();
      });
    });
  }

  function renderOptionsStep() {
    mainEl.innerHTML = `
      <h2>Дополнительные опции</h2>
      <div class="option-list">
        ${OPTIONS.map(o => `
          <label class="option-item ${state.optionIds.includes(o.id) ? "selected" : ""}">
            <input type="checkbox" name="option" value="${o.id}" ${state.optionIds.includes(o.id) ? "checked" : ""} />
            <span class="option-body">
              <strong>${o.name}</strong>
              <span class="muted">${o.description} · ${formatPrice(o.price)}</span>
            </span>
          </label>
        `).join("")}
      </div>
    `;
    mainEl.querySelectorAll('input[name="option"]').forEach(input => {
      input.addEventListener("change", () => {
        if (input.checked) {
          if (!state.optionIds.includes(input.value)) state.optionIds.push(input.value);
        } else {
          state.optionIds = state.optionIds.filter(id => id !== input.value);
        }
        renderStep();
      });
    });
  }

  function renderSummary() {
    if (!state.projectId) {
      summaryEl.innerHTML = `<h3>Предварительный расчёт</h3><p class="muted">Выберите проект, чтобы увидеть стоимость.</p>`;
      return;
    }
    try {
      const result = calcConstructionCost(state);
      summaryEl.innerHTML = `
        <h3>Предварительный расчёт</h3>
        <dl class="summary-list">
          <div><dt>Проект</dt><dd>${result.breakdown.project}</dd></div>
          <div><dt>Площадь</dt><dd>${result.breakdown.area} м²</dd></div>
          <div><dt>Комплектация</dt><dd>${result.breakdown.package}</dd></div>
          <div><dt>Материал</dt><dd>${result.breakdown.material}</dd></div>
          <div><dt>Опции</dt><dd>${result.breakdown.options.length ? result.breakdown.options.join(", ") : "—"}</dd></div>
        </dl>
        <p class="summary-total">Итого: <strong id="totalValue">${formatPrice(result.total)}</strong></p>
        <p class="muted small">Расчёт предварительный. Точная стоимость — после заявки.</p>
      `;
    } catch (e) {
      summaryEl.innerHTML = `<h3>Предварительный расчёт</h3><p class="muted">${e.message}</p>`;
    }
  }

  prevBtn.addEventListener("click", () => {
    if (state.step > 1) { state.step--; renderStep(); }
  });

  nextBtn.addEventListener("click", () => {
    if (state.step === 1 && !state.projectId) {
      alert("Сначала выберите проект дома.");
      return;
    }
    if (state.step < TOTAL_STEPS) {
      state.step++;
      renderStep();
    } else {

      const q = new URLSearchParams({
        project: state.projectId,
        package: state.packageId,
        material: state.materialId,
        options: state.optionIds.join(",")
      });
      location.href = "request.html?" + q.toString();
    }
  });

  renderStep();
})();