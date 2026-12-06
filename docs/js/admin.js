(function () {
  const ADMIN_TOKEN_KEY = "stroyservis_admin_token";
  let token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) {
    token = prompt("Введите токен администратора:") || "";
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  }

  const tableEl = document.getElementById("requestsTable");
  const filterEl = document.getElementById("statusFilter");
  const statsEl = document.getElementById("stats");
  const errorsEl = document.getElementById("adminErrors");
  if (!tableEl) return;

  let currentStatus = "";

  const STATUS_LABELS = { new: "Новая", in_progress: "В обработке", done: "Завершена" };

  async function api(path, options = {}) {
    const res = await fetch(`/api/admin${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", "x-admin-token": token, ...(options.headers || {}) }
    });
    if (res.status === 401) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      throw new Error("Доступ запрещён. Обновите страницу и введите токен.");
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Ошибка запроса");
    }
    return res.json();
  }

  async function loadStats() {
    try {
      const stats = await api("/stats");
      const byStatus = Object.fromEntries(stats.byStatus.map(s => [s.status, s.c]));
      statsEl.textContent = `Всего: ${stats.total} · Новых: ${byStatus.new || 0} · В обработке: ${byStatus.in_progress || 0} · Завершено: ${byStatus.done || 0}`;
    } catch (e) { /* тихо */ }
  }

  function renderTable(items) {
    if (!items.length) {
      tableEl.innerHTML = `<p class="muted">Заявок нет.</p>`;
      return;
    }
    tableEl.innerHTML = `
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID</th><th>Дата</th><th>Тип</th><th>Клиент</th><th>Сумма</th><th>Статус</th><th></th>
          </tr>
        </thead>
        <tbody>
          ${items.map(r => `
            <tr>
              <td>${r.id}</td>
              <td>${new Date(r.created_at).toLocaleString("ru-RU")}</td>
              <td>${r.type === "construction" ? "Строительство" : "Ремонт"}</td>
              <td>
                <strong>${r.client_name}</strong><br/>
                <span class="muted small">${r.client_phone}${r.client_email ? " · " + r.client_email : ""}</span>
              </td>
              <td>${formatPrice(r.estimate_total)}</td>
              <td><span class="status status-${r.status}">${STATUS_LABELS[r.status]}</span></td>
              <td><button class="btn-link" data-open="${r.id}">Подробнее</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
    tableEl.querySelectorAll("[data-open]").forEach(btn => {
      btn.addEventListener("click", () => openRequest(Number(btn.dataset.open)));
    });
  }

  async function loadRequests() {
    errorsEl.hidden = true;
    try {
      const q = currentStatus ? `?status=${currentStatus}` : "";
      const data = await api(`/requests${q}`);
      renderTable(data.items);
      loadStats();
    } catch (e) {
      errorsEl.hidden = false;
      errorsEl.textContent = e.message;
    }
  }

  async function openRequest(id) {
    try {
      const r = await api(`/requests/${id}`);
      const lines = (r.payload.type === "construction")
        ? [
            `Проект: ${r.payload.projectId}`,
            `Комплектация: ${r.payload.packageId}`,
            `Материал: ${r.payload.materialId}`,
            `Опции: ${(r.payload.optionIds || []).join(", ") || "—"}`
          ]
        : [
            `Площадь: ${r.payload.area} м²`,
            `Работы: ${(r.payload.workIds || []).join(", ")}`
          ];

      const nextStatus = r.status === "new" ? "in_progress" : r.status === "in_progress" ? "done" : null;

      const modal = document.createElement("div");
      modal.className = "modal";
      modal.innerHTML = `
        <div class="modal-content">
          <h2>Заявка #${r.id}</h2>
          <p class="muted">${new Date(r.created_at).toLocaleString("ru-RU")}</p>
          <p><strong>Клиент:</strong> ${r.client_name}</p>
          <p><strong>Телефон:</strong> ${r.client_phone}</p>
          ${r.client_email ? `<p><strong>Email:</strong> ${r.client_email}</p>` : ""}
          ${r.comment ? `<p><strong>Комментарий:</strong> ${r.comment}</p>` : ""}
          <h3>Параметры</h3>
          <ul>${lines.map(l => `<li>${l}</li>`).join("")}</ul>
          <p class="summary-total">Сумма: <strong>${formatPrice(r.estimate_total)}</strong></p>
          <p><strong>Статус:</strong> <span class="status status-${r.status}">${STATUS_LABELS[r.status]}</span></p>
          <div class="modal-actions">
            ${nextStatus ? `<button class="btn btn-primary" data-next="${nextStatus}">Перевести в «${STATUS_LABELS[nextStatus]}»</button>` : ""}
            <button class="btn btn-outline-dark" data-close>Закрыть</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector("[data-close]").addEventListener("click", () => modal.remove());
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });

      const nextBtn = modal.querySelector("[data-next]");
      if (nextBtn) {
        nextBtn.addEventListener("click", async () => {
          try {
            await api(`/requests/${r.id}/status`, {
              method: "PATCH",
              body: JSON.stringify({ status: nextStatus })
            });
            modal.remove();
            loadRequests();
          } catch (e) {
            alert(e.message);
          }
        });
      }
    } catch (e) {
      alert(e.message);
    }
  }

  filterEl.querySelectorAll(".chip").forEach(btn => {
    btn.addEventListener("click", () => {
      filterEl.querySelectorAll(".chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentStatus = btn.dataset.status;
      loadRequests();
    });
  });

  loadRequests();
})();