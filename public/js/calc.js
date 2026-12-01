function calcConstructionCost(cfg) {
  const project = PROJECTS.find(p => p.id === cfg.projectId);
  if (!project) throw new Error("Проект не выбран");

  const pkg = PACKAGES.find(p => p.id === cfg.packageId) || PACKAGES[0];
  const material = MATERIALS.find(m => m.id === cfg.materialId);
  if (!material) throw new Error("Материал не выбран");

  const packageCost = project.basePrice * pkg.multiplier;

  const baseMaterialPrice = 9000;
  const materialDiff = (material.pricePerM2 - baseMaterialPrice) * project.area;
  const materialCost = Math.max(0, materialDiff);

  const optionsCost = (cfg.optionIds || []).reduce((sum, id) => {
    const opt = OPTIONS.find(o => o.id === id);
    return sum + (opt ? opt.price : 0);
  }, 0);

  const total = packageCost + materialCost + optionsCost;

  return {
    base: project.basePrice,
    packageCost,
    materialCost,
    optionsCost,
    total,
    breakdown: {
      project: project.name,
      area: project.area,
      package: pkg.name,
      material: material.name,
      options: (cfg.optionIds || []).map(id => OPTIONS.find(o => o.id === id)?.name).filter(Boolean)
    }
  };
}

function calcRepairCost(cfg) {
  const area = Number(cfg.area) || 0;
  if (area <= 0) throw new Error("Укажите площадь помещения");

  const works = (cfg.workIds || []).map(id => {
    const w = REPAIR_WORKS.find(x => x.id === id);
    if (!w) return null;
    return { id: w.id, name: w.name, pricePerM2: w.pricePerM2, sum: w.pricePerM2 * area };
  }).filter(Boolean);

  const total = works.reduce((s, w) => s + w.sum, 0);
  return { total, works, area };
}

function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(value);
}