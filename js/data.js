const PROJECTS = [
  {
    id: "p-80",
    name: "Проект «Старт-80»",
    area: 80,
    floors: 1,
    basePrice: 2500000,
    image: "assets/project-80.jpg",
    description: "Компактный одноэтажный дом 80 м². Экономичное решение для небольшой семьи."
  },
  {
    id: "p-100",
    name: "Проект «Уют-100»",
    area: 100,
    floors: 1,
    basePrice: 3200000,
    image: "assets/project-100.jpg",
    description: "Одноэтажный дом 100 м² с террасой. Оптимален для семьи из 3–4 человек."
  },
  {
    id: "p-150",
    name: "Проект «Семья-150»",
    area: 150,
    floors: 2,
    basePrice: 4800000,
    image: "assets/project-150.jpg",
    description: "Двухэтажный дом 150 м² с гаражом. Просторная планировка для семьи из 4–5 человек."
  },
  {
    id: "p-200",
    name: "Проект «Комфорт-200»",
    area: 200,
    floors: 2,
    basePrice: 6500000,
    image: "assets/project-200.jpg",
    description: "Двухэтажный дом 200 м² с террасой и гаражом. Премиальная комплектация."
  }
];

const PACKAGES = [
  { id: "basic",   name: "Базовая",   multiplier: 1.0,  description: "Каркас, кровля, окна, черновая отделка." },
  { id: "standard", name: "Стандарт", multiplier: 1.25, description: "Базовая + инженерные сети, чистовая отделка." },
  { id: "premium",  name: "Премиум",  multiplier: 1.6,  description: "Стандарт + дизайнерская отделка, умный дом." }
];

const MATERIALS = [
  { id: "brick",  name: "Кирпич",    pricePerM2: 12000, description: "Долговечный, тёплый, классический." },
  { id: "gas",    name: "Газобетон", pricePerM2: 9000,  description: "Лёгкий, быстрый монтаж, хорошая теплоизоляция." },
  { id: "frame",  name: "Каркас",    pricePerM2: 7500,  description: "Экономичный, быстрый монтаж." },
  { id: "timber", name: "Брус",      pricePerM2: 10500, description: "Экологичный, тёплый, натуральный." }
];

const OPTIONS = [
  { id: "garage",  name: "Гараж",        price: 450000, description: "Встроенный гараж на 1 автомобиль." },
  { id: "terrace", name: "Терраса",      price: 280000, description: "Открытая терраса с навесом." },
  { id: "warmfloor", name: "Тёплый пол", price: 320000, description: "Водяной тёплый пол на 1-м этаже." },
  { id: "smart",   name: "Умный дом",    price: 390000, description: "Базовый комплект умного дома." }
];

const REPAIR_WORKS = [
  { id: "walls",  name: "Стены (штукатурка, покраска)", pricePerM2: 1800 },
  { id: "floor",  name: "Пол (стяжка, покрытие)",       pricePerM2: 2200 },
  { id: "ceiling", name: "Потолок (штукатурка, покраска)", pricePerM2: 1500 },
  { id: "tiles",  name: "Плитка (санузел, кухня)",      pricePerM2: 2600 },
  { id: "plumbing", name: "Сантехника (разводка, установка)", pricePerM2: 1900 },
  { id: "electric", name: "Электрика (разводка, точки)", pricePerM2: 1700 }
];

const REPAIR_TYPES = [
  { id: "room",  name: "Жилая комната" },
  { id: "kitchen",  name: "Кухня" },
  { id: "bathroom", name: "Ванная комната" },
  { id: "balcony",  name: "Балкон" },
];