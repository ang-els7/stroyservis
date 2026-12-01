const PACKAGE_MULT = { basic: 1.0, standard: 1.25, premium: 1.6 };
const BASE_MATERIAL_PRICE = 9000;

const PROJECTS = {
  "p-80":  { name: "Проект «Старт-80»",  area: 80,  basePrice: 2500000 },
  "p-100": { name: "Проект «Уют-100»",   area: 100, basePrice: 3200000 },
  "p-150": { name: "Проект «Семья-150»", area: 150, basePrice: 4800000 },
  "p-200": { name: "Проект «Комфорт-200»", area: 200, basePrice: 6500000 }
};

const MATERIALS = {
  brick:  { name: "Кирпич",    pricePerM2: 12000 },
  gas:    { name: "Газобетон", pricePerM2: 9000 },
  frame:  { name: "Каркас",    pricePerM2: 7500 },
  timber: { name: "Брус",      pricePerM2: 10500 }
};

const OPTIONS = {
  garage:   { name: "Гараж",      price: 450000 },
  terrace:  { name: "Терраса",    price: 280000 },
  warmfloor: { name: "Тёплый пол", price: 320000 },
  smart:    { name: "Умный дом",  price: 390000 }
};

const REPAIR_WORKS = {
  walls:    { name: "Стены",     pricePerM2: 1800 },
  floor:    { name: "Пол",       pricePerM2: 2200 },
  ceiling:  { name: "Потолок",   pricePerM2: 1500 },
  tiles:    { name: "Плитка",    pricePerM2: 2600 },
  plumbing: { name: "Сантехника", pricePerM2: 1900 },
  electric: { name: "Электрика", pricePerM2: 1700 }
};

function calcConstruction({ projectId, packageId, materialId, optionIds }) {
  const project = PROJECTS[projectId];
  if (!project) throw Object.assign(new Error("Проект не найден"), { status: 400 });
  const mult = PACKAGE_MULT[packageId];
  if (!mult) throw Object.assign(new Error("Комплектация не найдена"), { status: 400 });
  const material = MATERIALS[materialId];
  if (!material) throw Object.assign(new Error("Материал не найден"), { status: 400 });

  const packageCost = Math.round(project.basePrice * mult);
  const materialDiff = Math.max(0, (material.pricePerM2 - BASE_MATERIAL_PRICE) * project.area);
  const options = (optionIds || []).map(id => OPTIONS[id]).filter(Boolean);
  const optionsCost = options.reduce((s, o) => s + o.price, 0);

  return {
    type: "construction",
    project: { id: projectId, name: project.name, area: project.area, basePrice: project.basePrice },
    package: { id: packageId, multiplier: mult },
    material: { id: materialId, name: material.name },
    options: options.map(o => ({ name: o.name, price: o.price })),
    lines: [
      { label: `Проект (${project.name})`, amount: project.basePrice },
      { label: `Комплектация (×${mult})`, amount: packageCost - project.basePrice },
      { label: `Материал (${material.name})`, amount: materialDiff },
      ...options.map(o => ({ label: o.name, amount: o.price }))
    ],
    total: packageCost + materialDiff + optionsCost,
    disclaimer: "Расчёт предварительный. Точная стоимость — после согласования с менеджером."
  };
}

function calcRepair({ area, workIds }) {
  const a = Number(area);
  if (!a || a <= 0) throw Object.assign(new Error("Укажите площадь помещения"), { status: 400 });
  const works = (workIds || []).map(id => REPAIR_WORKS[id]).filter(Boolean);
  if (works.length === 0) throw Object.assign(new Error("Выберите виды работ"), { status: 400 });

  const lines = works.map(w => ({ label: `${w.name} (${a} м²)`, amount: w.pricePerM2 * a }));
  const total = lines.reduce((s, l) => s + l.amount, 0);

  return {
    type: "repair",
    area: a,
    lines,
    total,
    disclaimer: "Расчёт предварительный. Точная стоимость — после согласования с менеджером."
  };
}

function buildEstimate(payload) {
  if (!payload || !payload.type) throw Object.assign(new Error("Не указан тип расчёта"), { status: 400 });
  if (payload.type === "construction") return calcConstruction(payload);
  if (payload.type === "repair") return calcRepair(payload);
  throw Object.assign(new Error("Неизвестный тип расчёта"), { status: 400 });
}

module.exports = { buildEstimate };