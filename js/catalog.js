(function () {
  const list = document.getElementById("projectList");
  if (!list) return;

  list.innerHTML = PROJECTS.map(p => `
    <article class="card project-card">
      <div class="project-image" style="background-image:url('${p.image}')"></div>
      <h3>${p.name}</h3>
      <p class="muted">${p.area} м² · ${p.floors} эт.</p>
      <p>${p.description}</p>
      <p class="price">от ${formatPrice(p.basePrice)}</p>
      <a class="btn btn-primary" href="configurator.html?project=${p.id}">Настроить проект</a>
    </article>
  `).join("");
})();