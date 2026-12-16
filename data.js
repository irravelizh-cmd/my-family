/* Стол на неделю — база продуктов и блюд.
   Цены: ручная таблица по Москве, 16 декабря 2026.
   Единицы: g — граммы, ml — миллилитры, pcs — штуки.
   pack — размер упаковки в тех же единицах. */

const PRODUCTS = {
  // ── Мясо и рыба ──────────────────────────────────────────────
  chicken_thigh: { name: "Куриные бёдра", price: 340, unit: "g", pack: 900, packLabel: "900 г", cat: "Мясо и рыба", tags: ["meat", "poultry"], kbju: [185, 19, 12, 0] },
  chicken_fillet:{ name: "Куриное филе", price: 360, unit: "g", pack: 700, packLabel: "700 г", cat: "Мясо и рыба", tags: ["meat", "poultry"], kbju: [113, 23.6, 1.9, 0.4] },
  chicken_mince: { name: "Фарш куриный", price: 210, unit: "g", pack: 500, packLabel: "500 г", cat: "Мясо и рыба", tags: ["meat", "poultry"], kbju: [143, 17, 8, 0] },
  beef_mince:    { name: "Фарш говяжий", price: 330, unit: "g", pack: 500, packLabel: "500 г", cat: "Мясо и рыба", tags: ["meat", "beef"], kbju: [254, 17, 20, 0] },
  beef_goulash:  { name: "Говядина для тушения", price: 520, unit: "g", pack: 700, packLabel: "700 г", cat: "Мясо и рыба", tags: ["meat", "beef"], kbju: [187, 19, 12, 0] },
  beef_steak:    { name: "Говяжья вырезка", price: 620, unit: "g", pack: 400, packLabel: "400 г", cat: "Мясо и рыба", tags: ["meat", "beef"], kbju: [158, 22, 7.5, 0] },
  pork_shoulder: { name: "Свинина, лопатка", price: 350, unit: "g", pack: 700, packLabel: "700 г", cat: "Мясо и рыба", tags: ["meat", "pork"], kbju: [230, 17, 18, 0] },
  pork_ribs:     { name: "Свиные рёбрышки", price: 400, unit: "g", pack: 800, packLabel: "800 г", cat: "Мясо и рыба", tags: ["meat", "pork"], kbju: [320, 15, 29, 0] },
  turkey_fillet: { name: "Филе индейки", price: 430, unit: "g", pack: 700, packLabel: "700 г", cat: "Мясо и рыба", tags: ["meat", "poultry"], kbju: [104, 19, 2, 0] },
  pollock:       { name: "Минтай, филе", price: 240, unit: "g", pack: 600, packLabel: "600 г", cat: "Мясо и рыба", tags: ["fish"], kbju: [72, 16, 1, 0] },
  pink_salmon:   { name: "Горбуша, филе", price: 260, unit: "g", pack: 500, packLabel: "500 г", cat: "Мясо и рыба", tags: ["fish"], kbju: [140, 20.5, 6.5, 0] },
  salmon:        { name: "Сёмга", price: 680, unit: "g", pack: 400, packLabel: "400 г", cat: "Мясо и рыба", tags: ["fish"], kbju: [208, 20, 13, 0] },
  shrimp:        { name: "Креветки очищенные", price: 420, unit: "g", pack: 400, packLabel: "400 г", cat: "Мясо и рыба", tags: ["fish", "seafood"], kbju: [97, 20, 1.5, 0] },

  // ── Молочное и яйца ─────────────────────────────────────────
  eggs:          { name: "Яйца С1", price: 120, unit: "pcs", pack: 10, packLabel: "10 шт", cat: "Молочное и яйца", tags: ["egg"], kbju: [78, 6.3, 5.3, 0.4] },
  milk:          { name: "Молоко 2,5%", price: 105, unit: "ml", pack: 1000, packLabel: "1 л", cat: "Молочное и яйца", tags: ["dairy"], kbju: [52, 2.8, 2.5, 4.7] },
  kefir:         { name: "Кефир 2,5%", price: 120, unit: "ml", pack: 900, packLabel: "0,9 л", cat: "Молочное и яйца", tags: ["dairy"], kbju: [51, 3, 2.5, 4] },
  cottage:       { name: "Творог 5%", price: 220, unit: "g", pack: 350, packLabel: "350 г", cat: "Молочное и яйца", tags: ["dairy"], kbju: [121, 17, 5, 1.8] },
  sour_cream:    { name: "Сметана 15%", price: 140, unit: "g", pack: 300, packLabel: "300 г", cat: "Молочное и яйца", tags: ["dairy"], kbju: [160, 2.6, 15, 3] },
  cheese:        { name: "Сыр твёрдый", price: 230, unit: "g", pack: 200, packLabel: "200 г", cat: "Молочное и яйца", tags: ["dairy"], kbju: [350, 25, 27, 0] },
  butter:        { name: "Масло сливочное", price: 200, unit: "g", pack: 180, packLabel: "180 г", cat: "Молочное и яйца", tags: ["dairy"], kbju: [748, 0.5, 82, 0.8] },
  cream:         { name: "Сливки 20%", price: 160, unit: "ml", pack: 250, packLabel: "250 мл", cat: "Молочное и яйца", tags: ["dairy"], kbju: [205, 2.8, 20, 3.7] },
  yogurt:        { name: "Йогурт натуральный", price: 160, unit: "g", pack: 400, packLabel: "400 г", cat: "Молочное и яйца", tags: ["dairy"], kbju: [66, 5, 1.5, 6] },

  // ── Овощи и фрукты ──────────────────────────────────────────
  potato:        { name: "Картофель", price: 55, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Овощи и фрукты", tags: ["veg"], kbju: [77, 2, 0.4, 16] },
  carrot:        { name: "Морковь", price: 55, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Овощи и фрукты", tags: ["veg"], kbju: [35, 1.3, 0.1, 7] },
  onion:         { name: "Лук репчатый", price: 45, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Овощи и фрукты", tags: ["veg"], kbju: [41, 1.4, 0, 8] },
  garlic:        { name: "Чеснок", price: 39, unit: "g", pack: 100, packLabel: "100 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [149, 6.4, 0.5, 30] },
  cabbage:       { name: "Капуста белокочанная", price: 45, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Овощи и фрукты", tags: ["veg"], kbju: [27, 1.8, 0.1, 4.7] },
  beetroot:      { name: "Свёкла", price: 55, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Овощи и фрукты", tags: ["veg"], kbju: [40, 1.5, 0.1, 9] },
  zucchini:      { name: "Кабачки", price: 140, unit: "g", pack: 900, packLabel: "900 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [24, 0.6, 0.3, 4.6] },
  eggplant:      { name: "Баклажаны", price: 170, unit: "g", pack: 700, packLabel: "700 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [24, 1.2, 0.1, 5.1] },
  tomato:        { name: "Помидоры", price: 190, unit: "g", pack: 700, packLabel: "700 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [20, 0.6, 0.2, 4.2] },
  cucumber:      { name: "Огурцы", price: 120, unit: "g", pack: 600, packLabel: "600 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [15, 0.8, 0.1, 2.8] },
  bell_pepper:   { name: "Перец сладкий", price: 180, unit: "g", pack: 500, packLabel: "500 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [27, 1.3, 0, 5.3] },
  mushrooms:     { name: "Шампиньоны", price: 160, unit: "g", pack: 500, packLabel: "500 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [27, 4.3, 1, 0.1] },
  pumpkin:       { name: "Тыква", price: 70, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Овощи и фрукты", tags: ["veg"], kbju: [26, 1, 0.1, 6.4] },
  cauliflower:   { name: "Капуста цветная", price: 140, unit: "g", pack: 900, packLabel: "900 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [30, 2.5, 0.3, 4.2] },
  herbs:         { name: "Зелень (укроп, петрушка)", price: 60, unit: "g", pack: 100, packLabel: "100 г", cat: "Овощи и фрукты", tags: ["veg"], kbju: [40, 3, 0.5, 5] },
  apple:         { name: "Яблоки", price: 110, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Овощи и фрукты", tags: ["veg"], kbju: [47, 0.4, 0.4, 10] },
  banana:        { name: "Бананы", price: 130, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Овощи и фрукты", tags: ["veg"], kbju: [96, 1.5, 0.2, 21] },

  // ── Бакалея ─────────────────────────────────────────────────
  oats:          { name: "Овсяные хлопья", price: 65, unit: "g", pack: 500, packLabel: "500 г", cat: "Бакалея", tags: [], kbju: [352, 12, 6, 60] },
  buckwheat:     { name: "Гречка", price: 95, unit: "g", pack: 800, packLabel: "800 г", cat: "Бакалея", tags: [], kbju: [313, 12.6, 3.3, 62] },
  rice:          { name: "Рис", price: 110, unit: "g", pack: 800, packLabel: "800 г", cat: "Бакалея", tags: [], kbju: [344, 6.7, 0.7, 78] },
  bulgur:        { name: "Булгур", price: 110, unit: "g", pack: 500, packLabel: "500 г", cat: "Бакалея", tags: ["gluten"], kbju: [342, 12, 1.3, 57] },
  pasta:         { name: "Макароны из твёрдых сортов", price: 85, unit: "g", pack: 450, packLabel: "450 г", cat: "Бакалея", tags: ["gluten"], kbju: [344, 11, 1.3, 71] },
  lentils:       { name: "Чечевица красная", price: 110, unit: "g", pack: 500, packLabel: "500 г", cat: "Бакалея", tags: ["legume"], kbju: [295, 24, 1.5, 46] },
  chickpeas_can: { name: "Нут консервированный", price: 130, unit: "g", pack: 400, packLabel: "400 г", cat: "Бакалея", tags: ["legume"], kbju: [130, 7.5, 2.5, 18] },
  beans_can:     { name: "Фасоль красная консервированная", price: 130, unit: "g", pack: 400, packLabel: "400 г", cat: "Бакалея", tags: ["legume"], kbju: [93, 6.9, 0.5, 13.6] },
  flour:         { name: "Мука пшеничная", price: 65, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Бакалея", tags: ["gluten"], kbju: [334, 10, 1, 70] },
  sugar:         { name: "Сахар", price: 85, unit: "g", pack: 1000, packLabel: "1 кг", cat: "Бакалея", tags: ["sugar"], kbju: [399, 0, 0, 99.8] },
  tomato_paste:  { name: "Томатная паста", price: 90, unit: "g", pack: 200, packLabel: "200 г", cat: "Бакалея", tags: ["veg"], kbju: [99, 4.8, 0, 19] },
  oil:           { name: "Масло растительное", price: 160, unit: "ml", pack: 900, packLabel: "0,9 л", cat: "Бакалея", tags: [], kbju: [899, 0, 99.9, 0] },
  bread:         { name: "Хлеб цельнозерновой", price: 80, unit: "g", pack: 400, packLabel: "400 г", cat: "Хлеб и выпечка", tags: ["gluten"], kbju: [242, 8, 1, 48] },
  spices:        { name: "Соль и специи", price: 60, unit: "g", pack: 100, packLabel: "набор 100 г", cat: "Бакалея", tags: [], kbju: [0, 0, 0, 0] },

  // ── Заморозка ───────────────────────────────────────────────
  broccoli:      { name: "Брокколи замороженная", price: 140, unit: "g", pack: 400, packLabel: "400 г", cat: "Заморозка", tags: ["veg"], kbju: [28, 3, 0.4, 5] },
  frozen_veg:    { name: "Овощная смесь замороженная", price: 110, unit: "g", pack: 400, packLabel: "400 г", cat: "Заморозка", tags: ["veg"], kbju: [40, 2, 0.3, 8] },
  frozen_berries:{ name: "Ягоды замороженные", price: 150, unit: "g", pack: 300, packLabel: "300 г", cat: "Заморозка", tags: ["veg"], kbju: [45, 0.8, 0.4, 10] },
  spinach:       { name: "Шпинат замороженный", price: 160, unit: "g", pack: 400, packLabel: "400 г", cat: "Заморозка", tags: ["veg"], kbju: [23, 2.9, 0.3, 1.4] }
};

const CAT_ORDER = ["Мясо и рыба", "Молочное и яйца", "Овощи и фрукты", "Бакалея", "Хлеб и выпечка", "Заморозка"];

const AGE_GROUPS = {
  adult:  { label: "Взрослый",       portion: 1 },
  teen:   { label: "Подросток",      portion: 0.95 },
  child:  { label: "Ребёнок 7–13",   portion: 0.75 },
  toddler:{ label: "Ребёнок до 7",   portion: 0.55 }
};

const FAVORITES = [
  { id: "chicken", label: "Курица" },
  { id: "meat", label: "Мясо" },
  { id: "fish", label: "Рыба" },
  { id: "veg", label: "Овощи" },
  { id: "soup", label: "Супы" },
  { id: "cereal", label: "Каши" },
  { id: "pasta", label: "Паста" },
  { id: "dairy", label: "Творог и сыр" },
  { id: "legume", label: "Бобовые" },
  { id: "eggs", label: "Яйца" }
];

const DISLIKES = [
  { id: "onion", label: "Лук" },
  { id: "garlic", label: "Чеснок" },
  { id: "mushrooms", label: "Грибы" },
  { id: "zucchini", label: "Кабачки" },
  { id: "eggplant", label: "Баклажаны" },
  { id: "cabbage", label: "Капуста" },
  { id: "beetroot", label: "Свёкла" },
  { id: "tomato", label: "Помидоры" },
  { id: "bell_pepper", label: "Перец" },
  { id: "carrot", label: "Морковь" }
];

const EXCLUSIONS = [
  { id: "meat", label: "Мясо и птица" },
  { id: "fish", label: "Рыба" },
  { id: "dairy", label: "Молочное" },
  { id: "egg", label: "Яйца" },
  { id: "gluten", label: "Глютен" },
  { id: "sugar", label: "Сахар" },
  { id: "pork", label: "Свинина" },
  { id: "beef", label: "Говядина" }
];

const EQUIPMENT = {
  stove:  { label: "Плита", always: true },
  oven:   { label: "Духовка" },
  multi:  { label: "Мультиварка" },
  aero:   { label: "Аэрогриль" },
  freezer:{ label: "Морозилка" }
};

/* Рецепты.
   meal: z — завтрак, s — обед, u — ужин.
   equip — любая из перечисленных единиц техники подойдёт.
   active — активные минуты, total — всё время.
   keep — сколько дней блюдо стоит в холодильнике.
   freezable — можно заморозить.
   cats — категории для «любимого», protein — основной белок. */
const RECIPES = [
  // ── Завтраки ────────────────────────────────────────────────
  { id: "ovs", name: "Овсянка с яблоком и корицей", meal: "z", equip: ["stove", "multi"], active: 5, total: 15, keep: 1, freezable: false, protein: "veg", cats: ["cereal", "veg"], photo: "",
    ingredients: { oats: 55, milk: 150, apple: 80, butter: 5, sugar: 4, spices: 1 },
    steps: ["Хлопья залить молоком и варить 7–8 минут на небольшом огне.", "Яблоко нарезать кубиком, добавить за 2 минуты до готовности.", "Положить масло, сахар и щепотку корицы, перемешать."],
    tip: "Если молоко исключено — сварите на воде и добавьте банан." },
  { id: "syrn", name: "Сырники со сметаной", meal: "z", equip: ["stove", "oven", "aero"], active: 15, total: 25, keep: 2, freezable: true, protein: "dairy", cats: ["dairy"], photo: "",
    ingredients: { cottage: 130, eggs: 0.4, flour: 20, sugar: 10, sour_cream: 20, oil: 5, spices: 1 },
    steps: ["Творог, яйцо, муку и сахар смешать до однородности.", "Сформировать 3–4 сырника и обжарить по 3 минуты с каждой стороны.", "Подать со сметаной."],
    tip: "Можно запечь при 190 °C 15 минут — без лишнего масла." },
  { id: "omelet", name: "Омлет с овощами и тостом", meal: "z", equip: ["stove", "oven", "multi"], active: 8, total: 15, keep: 1, freezable: false, protein: "eggs", cats: ["eggs", "veg"], photo: "",
    ingredients: { eggs: 2, milk: 40, tomato: 60, bell_pepper: 40, cheese: 15, bread: 40, oil: 3, spices: 1 },
    steps: ["Овощи нарезать и прогреть на масле 2 минуты.", "Залить взбитыми яйцами с молоком, готовить под крышкой 5 минут.", "Посыпать сыром, подать с тостом."],
    tip: "Быстрый завтрак: овощи можно взять из вчерашней заготовки." },
  { id: "buckmilk", name: "Гречка с молоком", meal: "z", equip: ["stove", "multi"], active: 3, total: 20, keep: 1, freezable: false, protein: "veg", cats: ["cereal"], photo: "",
    ingredients: { buckwheat: 60, milk: 180, butter: 5, sugar: 4, spices: 1 },
    steps: ["Гречку промыть, залить водой 1:2 и варить 15 минут.", "Добавить молоко, масло и сахар, прогреть 2 минуты."],
    tip: "С вечера залейте гречку кипятком — утром останется только разогреть." },
  { id: "tvban", name: "Творог с бананом и сметаной", meal: "z", equip: [], active: 2, total: 2, keep: 1, freezable: false, protein: "dairy", cats: ["dairy"], photo: "",
    ingredients: { cottage: 160, banana: 90, sour_cream: 20, spices: 0 },
    steps: ["Творог выложить в миску.", "Банан нарезать кружками, добавить сметану и перемешать."],
    tip: "Самый быстрый завтрак в базе — 2 минуты без плиты." },
  { id: "blini", name: "Блины со сметаной", meal: "z", equip: ["stove"], active: 20, total: 30, keep: 2, freezable: true, protein: "dairy", cats: ["dairy"], photo: "",
    ingredients: { flour: 45, milk: 120, eggs: 0.4, sugar: 6, oil: 5, sour_cream: 25, spices: 1 },
    steps: ["Смешать муку, молоко, яйцо, сахар и щепотку соли.", "Жарить тонкие блины по 1 минуте с каждой стороны.", "Подать со сметаной."],
    tip: "Испеките двойную порцию и заморозьте — будет завтрак на будни." },
  { id: "casserole", name: "Творожная запеканка с ягодами", meal: "z", equip: ["oven", "multi", "aero"], active: 12, total: 40, keep: 2, freezable: true, protein: "dairy", cats: ["dairy"], photo: "",
    ingredients: { cottage: 140, eggs: 0.4, oats: 25, sugar: 10, sour_cream: 20, frozen_berries: 50, spices: 0 },
    steps: ["Смешать творог, яйцо, овсянку, сахар и сметану.", "Выложить в форму, сверху разложить ягоды.", "Запекать 30 минут при 180 °C."],
    tip: "Готовьте сразу на 2 дня: в холодильнике запеканка не теряет вкус." },
  { id: "toast_egg", name: "Яйцо, тост с сыром и огурец", meal: "z", equip: ["stove"], active: 7, total: 10, keep: 1, freezable: false, protein: "eggs", cats: ["eggs"], photo: "",
    ingredients: { bread: 50, eggs: 1, cheese: 20, cucumber: 60, butter: 4, spices: 1 },
    steps: ["Яйцо сварить или поджарить по вкусу.", "Хлеб подсушить, положить сыр и огурец.", "Подать вместе."],
    tip: "Можно собрать как сэндвич и взять с собой." },
  { id: "yogurt_berries", name: "Йогурт с ягодами и овсянкой", meal: "z", equip: [], active: 3, total: 3, keep: 1, freezable: false, protein: "dairy", cats: ["dairy"], photo: "",
    ingredients: { yogurt: 180, frozen_berries: 50, oats: 25, banana: 50, spices: 0 },
    steps: ["Йогурт выложить в миску.", "Добавить ягоды, овсянку и банан, перемешать."],
    tip: "Ягоды достаньте из морозилки накануне — вкус будет ярче." },
  { id: "rice_pumpkin", name: "Рисовая каша с тыквой", meal: "z", equip: ["stove", "multi"], active: 5, total: 25, keep: 1, freezable: false, protein: "veg", cats: ["cereal", "veg"], photo: "",
    ingredients: { rice: 55, milk: 180, pumpkin: 100, butter: 5, sugar: 4, spices: 1 },
    steps: ["Тыкву нарезать кубиком, рис промыть.", "Варить рис с тыквой в молоке 20 минут.", "Добавить масло и сахар."],
    tip: "В мультиварке поставьте на отложенный старт — каша будет к завтраку." },
  { id: "shakshuka", name: "Шакшука с помидорами", meal: "z", equip: ["stove"], active: 12, total: 20, keep: 1, freezable: false, protein: "eggs", cats: ["eggs", "veg"], photo: "",
    ingredients: { eggs: 2, tomato: 120, bell_pepper: 50, onion: 25, garlic: 2, oil: 5, bread: 40, spices: 1 },
    steps: ["Лук и перец обжарить 3 минуты, добавить помидоры и чеснок.", "Сделать углубления и вбить яйца.", "Готовить под крышкой 6–7 минут, подать с хлебом."],
    tip: "Любителям острого — щепотка паприки или хлопья чили." },
  { id: "ovs_water", name: "Овсянка на воде с бананом и ягодами", meal: "z", equip: ["stove", "multi"], active: 5, total: 15, keep: 1, freezable: false, protein: "veg", cats: ["cereal", "veg"], photo: "",
    ingredients: { oats: 65, banana: 80, frozen_berries: 45, apple: 60, spices: 1 },
    steps: ["Хлопья залить 250 мл воды и варить 6–7 минут.", "Добавить нарезанные банан и яблоко.", "Прогреть минуту, сверху выложить ягоды."],
    tip: "Подходит для постного и безмолочного стола; сахар не нужен — сладости дают банан и ягоды." },
  { id: "buck_apple", name: "Гречка с яблоком и корицей на воде", meal: "z", equip: ["stove", "multi"], active: 4, total: 20, keep: 1, freezable: false, protein: "veg", cats: ["cereal", "veg"], photo: "",
    ingredients: { buckwheat: 70, apple: 100, banana: 60, frozen_berries: 30, spices: 1 },
    steps: ["Гречку промыть, залить 200 мл воды и варить 15 минут.", "Яблоко нарезать кубиком и добавить за 3 минуты до готовности.", "Положить банан, ягоды и щепотку корицы."],
    tip: "Без молока, яиц и сахара — подходит для строгих ограничений." },

  // ── Обеды ───────────────────────────────────────────────────
  { id: "chicken_noodle", name: "Куриный суп с лапшой", meal: "s", equip: ["stove", "multi"], active: 15, total: 50, keep: 3, freezable: true, protein: "chicken", cats: ["soup", "chicken", "veg"], photo: "img/soup-bread.jpg",
    ingredients: { chicken_thigh: 100, potato: 100, carrot: 30, onion: 25, pasta: 25, oil: 3, herbs: 5, spices: 1 },
    steps: ["Курицу залить 1,2 л воды, довести до кипения и варить 25 минут.", "Добавить картофель, морковь и лук, варить 10 минут.", "Всыпать лапшу, готовить ещё 3 минуты, добавить зелень."],
    tip: "Снимите пену после закипания — бульон будет прозрачным." },
  { id: "borscht", name: "Борщ с говядиной", meal: "s", equip: ["stove", "multi"], active: 18, total: 70, keep: 3, freezable: true, protein: "beef", cats: ["soup", "meat", "veg"], photo: "",
    ingredients: { beef_goulash: 70, beetroot: 80, cabbage: 80, potato: 70, carrot: 25, onion: 25, tomato_paste: 10, oil: 5, sour_cream: 20, garlic: 3, herbs: 5, spices: 1 },
    steps: ["Мясо варить 40 минут, снимая пену.", "Свёклу, морковь и лук потушить с томатной пастой 10 минут.", "Добавить капусту и картофель в бульон, через 10 минут — зажарку.", "Дать настояться 10 минут, подать со сметаной и зеленью."],
    tip: "На следующий день борщ вкуснее — смело готовьте на 3 дня." },
  { id: "lentil_soup", name: "Крем-суп из красной чечевицы", meal: "s", equip: ["stove", "multi"], active: 12, total: 35, keep: 3, freezable: true, protein: "legume", cats: ["soup", "legume", "veg"], photo: "",
    ingredients: { lentils: 55, potato: 60, carrot: 35, onion: 20, tomato_paste: 10, oil: 5, garlic: 2, bread: 30, spices: 1 },
    steps: ["Лук, морковь и чеснок прогреть 4 минуты.", "Добавить чечевицу, картофель, томатную пасту и 1 л воды.", "Варить 20 минут и пробить блендером.", "Подать с сухариками из хлеба."],
    tip: "Без хлеба суп остаётся сытным — подойдёт для безглютенового меню." },
  { id: "cabbage_soup", name: "Щи из свежей капусты с грибами", meal: "s", equip: ["stove", "multi"], active: 15, total: 50, keep: 3, freezable: true, protein: "veg", cats: ["soup", "veg"], photo: "",
    ingredients: { cabbage: 120, potato: 80, carrot: 30, onion: 25, mushrooms: 50, tomato_paste: 10, oil: 5, sour_cream: 20, herbs: 5, spices: 1 },
    steps: ["Грибы и лук обжарить 5 минут.", "Добавить воду, картофель и капусту, варить 15 минут.", "Заправить томатной пастой, посолить, добавить зелень.", "Подать со сметаной."],
    tip: "Грибы можно заменить на 100 г фасоли — будет сытнее." },
  { id: "pumpkin_soup", name: "Крем-суп из тыквы с креветками", meal: "s", equip: ["stove", "multi"], active: 15, total: 30, keep: 2, freezable: false, protein: "seafood", cats: ["soup", "fish", "veg"], photo: "img/pumpkin-shrimp-soup.jpg",
    ingredients: { pumpkin: 200, carrot: 30, onion: 20, cream: 40, shrimp: 60, oil: 4, garlic: 2, spices: 1 },
    steps: ["Тыкву, морковь и лук потушить 15 минут с водой.", "Пробить блендером, влить сливки и прогреть.", "Креветки обжарить 2 минуты и выложить в суп."],
    tip: "Креветки добавляйте перед подачей — иначе станут резиновыми." },
  { id: "cauliflower_soup", name: "Крем-суп из цветной капусты", meal: "s", equip: ["stove", "multi"], active: 15, total: 35, keep: 3, freezable: true, protein: "dairy", cats: ["soup", "veg", "dairy"], photo: "img/cauliflower-soup.jpg",
    ingredients: { cauliflower: 200, potato: 70, onion: 20, milk: 60, cream: 30, butter: 5, cheese: 10, spices: 1 },
    steps: ["Капусту и картофель варить 15 минут.", "Добавить молоко, сливки и масло, пробить блендером.", "Посыпать сыром и зеленью."],
    tip: "Запечённая цветная капуста даёт более насыщенный вкус." },
  { id: "mushroom_soup", name: "Грибной суп с картофелем", meal: "s", equip: ["stove", "multi"], active: 15, total: 40, keep: 3, freezable: true, protein: "veg", cats: ["soup", "veg"], photo: "img/cream-soup.jpg",
    ingredients: { mushrooms: 120, potato: 120, carrot: 30, onion: 25, oil: 5, sour_cream: 15, herbs: 5, spices: 1 },
    steps: ["Грибы с луком обжарить до золотистого цвета.", "Добавить картофель и 1 л воды, варить 20 минут.", "Заправить сметаной и зеленью."],
    tip: "Сухие грибы дадут более глубокий аромат, если есть дома." },
  { id: "bean_soup", name: "Суп с красной фасолью и томатами", meal: "s", equip: ["stove", "multi"], active: 12, total: 30, keep: 3, freezable: true, protein: "legume", cats: ["soup", "legume", "veg"], photo: "",
    ingredients: { beans_can: 120, potato: 80, carrot: 30, onion: 20, tomato_paste: 15, oil: 5, garlic: 2, herbs: 5, spices: 1 },
    steps: ["Лук, морковь и чеснок прогреть 4 минуты.", "Добавить картофель, воду и томатную пасту, варить 15 минут.", "Добавить фасоль и прогреть 5 минут."],
    tip: "Консервированную фасоль не нужно замачивать — экономия времени." },
  { id: "meatball_soup", name: "Суп с фрикадельками из курицы", meal: "s", equip: ["stove", "multi"], active: 15, total: 35, keep: 3, freezable: true, protein: "chicken", cats: ["soup", "chicken", "veg"], photo: "",
    ingredients: { chicken_mince: 80, potato: 100, carrot: 30, onion: 20, pasta: 20, herbs: 5, oil: 3, spices: 1 },
    steps: ["Из фарша, половины лука и специй скатать небольшие фрикадельки.", "В воду добавить картофель и морковь, варить 10 минут.", "Опустить фрикадельки, через 7 минут добавить лапшу и зелень."],
    tip: "Фрикадельки можно заморозить сырыми и варить прямо из морозилки." },
  { id: "bean_salad", name: "Салат с фасолью, яйцом и овощами", meal: "s", equip: [], active: 8, total: 12, keep: 1, freezable: false, protein: "eggs", cats: ["legume", "eggs", "veg"], photo: "",
    ingredients: { beans_can: 100, eggs: 1, cucumber: 70, tomato: 70, bell_pepper: 40, oil: 6, herbs: 5, bread: 30, spices: 1 },
    steps: ["Яйцо сварить вкрутую и нарезать.", "Овощи нарезать, смешать с фасолью и яйцом.", "Заправить маслом, добавить зелень, подать с хлебом."],
    tip: "Готовится без плиты, если яйца сварены заранее." },
  { id: "veg_rice_soup", name: "Овощной суп с рисом", meal: "s", equip: ["stove", "multi"], active: 12, total: 35, keep: 3, freezable: true, protein: "veg", cats: ["soup", "veg", "cereal"], photo: "",
    ingredients: { rice: 35, potato: 80, carrot: 35, onion: 20, frozen_veg: 100, tomato_paste: 12, oil: 5, herbs: 5, spices: 1 },
    steps: ["Лук и морковь прогреть 4 минуты.", "Добавить картофель, рис, воду и томатную пасту, варить 15 минут.", "Всыпать овощную смесь, готовить ещё 5 минут."],
    tip: "Хороший способ использовать остатки овощей из холодильника." },
  { id: "broccoli_soup", name: "Суп-пюре из брокколи с сыром", meal: "s", equip: ["stove", "multi"], active: 12, total: 30, keep: 2, freezable: false, protein: "dairy", cats: ["soup", "veg", "dairy"], photo: "",
    ingredients: { broccoli: 180, potato: 80, onion: 20, milk: 80, cheese: 20, butter: 5, spices: 1 },
    steps: ["Брокколи и картофель варить 15 минут.", "Добавить молоко и масло, пробить блендером.", "Посыпать сыром перед подачей."],
    tip: "Замороженная брокколи не требует разморозки." },

  // ── Ужины ───────────────────────────────────────────────────
  { id: "chicken_potato", name: "Куриные бёдра с картофелем и овощами", meal: "u", equip: ["oven", "aero"], active: 12, total: 50, keep: 2, freezable: true, protein: "chicken", cats: ["chicken", "veg"], photo: "",
    ingredients: { chicken_thigh: 180, potato: 180, carrot: 60, onion: 25, bell_pepper: 50, oil: 8, spices: 1 },
    steps: ["Овощи и курицу нарезать крупно, смешать с маслом и специями.", "Выложить на противень в один слой.", "Запекать 35–40 минут при 200 °C."],
    tip: "Один противень — весь ужин. Овощи можно менять по сезону." },
  { id: "chicken_cutlets", name: "Куриные котлеты с картофельным пюре", meal: "u", equip: ["stove", "oven", "aero"], active: 20, total: 45, keep: 2, freezable: true, protein: "chicken", cats: ["chicken", "veg"], photo: "img/chicken-cutlets.jpg",
    ingredients: { chicken_mince: 140, eggs: 0.2, bread: 15, onion: 20, potato: 220, milk: 40, butter: 8, oil: 5, spices: 1 },
    steps: ["Фарш смешать с яйцом, размоченным хлебом и луком.", "Сформировать котлеты и обжарить по 4 минуты с каждой стороны.", "Картофель сварить и размять с молоком и маслом."],
    tip: "Котлеты можно запечь при 190 °C 20 минут — меньше масла." },
  { id: "chicken_buckwheat", name: "Куриное филе с гречкой и кабачками", meal: "u", equip: ["stove", "oven", "aero"], active: 15, total: 35, keep: 2, freezable: true, protein: "chicken", cats: ["chicken", "cereal", "veg"], photo: "",
    ingredients: { chicken_fillet: 150, buckwheat: 65, zucchini: 100, bell_pepper: 50, onion: 20, oil: 7, spices: 1 },
    steps: ["Гречку сварить 15 минут.", "Филе и овощи обжарить или запечь 15 минут.", "Смешать и подать."],
    tip: "Филе перед готовкой разрежьте вдоль — прожарится быстрее." },
  { id: "turkey_bulgur", name: "Индейка с булгуром и овощами", meal: "u", equip: ["stove", "oven", "aero"], active: 15, total: 35, keep: 2, freezable: true, protein: "turkey", cats: ["chicken", "cereal", "veg"], photo: "",
    ingredients: { turkey_fillet: 150, bulgur: 65, bell_pepper: 70, tomato: 70, onion: 20, oil: 7, spices: 1 },
    steps: ["Булгур залить кипятком 1:2 и оставить под крышкой 15 минут.", "Индейку нарезать и обжарить 8 минут.", "Добавить овощи, готовить ещё 5 минут."],
    tip: "Булгур можно заменить на рис или гречку." },
  { id: "beef_stew", name: "Гуляш из говядины с картофелем", meal: "u", equip: ["stove", "multi"], active: 15, total: 70, keep: 3, freezable: true, protein: "beef", cats: ["meat", "veg"], photo: "",
    ingredients: { beef_goulash: 110, potato: 200, carrot: 50, onion: 25, tomato_paste: 12, oil: 6, herbs: 5, spices: 1 },
    steps: ["Мясо обжарить 5 минут, добавить лук и морковь.", "Влить воду, тушить 40 минут.", "Добавить картофель и томатную пасту, готовить ещё 15 минут."],
    tip: "В мультиварке поставьте на 1 час — мясо станет мягче." },
  { id: "beef_steak", name: "Стейк из говядины с овощами", meal: "u", equip: ["stove", "aero"], active: 12, total: 25, keep: 1, freezable: false, protein: "beef", cats: ["meat", "veg"], photo: "",
    ingredients: { beef_steak: 150, zucchini: 120, bell_pepper: 80, tomato: 60, oil: 8, spices: 1 },
    steps: ["Стейк обсушить, посолить и обжарить по 3–4 минуты с каждой стороны.", "Овощи нарезать и обжарить 5 минут.", "Дать мясу отдохнуть 5 минут перед подачей."],
    tip: "Самый быстрый ужин из «богатой» части базы." },
  { id: "meatballs_pasta", name: "Тефтели в томате с пастой", meal: "u", equip: ["stove", "oven", "multi", "aero"], active: 18, total: 45, keep: 2, freezable: true, protein: "chicken", cats: ["chicken", "pasta"], photo: "",
    ingredients: { chicken_mince: 130, rice: 25, onion: 20, carrot: 20, tomato_paste: 15, sour_cream: 15, pasta: 70, oil: 5, cheese: 10, spices: 1 },
    steps: ["Фарш смешать с рисом и луком, скатать тефтели.", "Обжарить 5 минут, добавить томатную пасту, сметану и воду.", "Тушить 15 минут, отдельно сварить пасту."],
    tip: "Тефтели можно заморозить вместе с соусом." },
  { id: "bolognese", name: "Паста болоньезе", meal: "u", equip: ["stove"], active: 15, total: 35, keep: 2, freezable: true, protein: "beef", cats: ["pasta", "meat"], photo: "img/pasta-bolognese.jpg",
    ingredients: { pasta: 90, beef_mince: 100, tomato: 100, onion: 30, carrot: 30, garlic: 3, oil: 6, cheese: 10, herbs: 4, spices: 1 },
    steps: ["Лук, морковь и чеснок обжарить 5 минут.", "Добавить фарш, готовить до румяности.", "Ввести помидоры и тушить 15 минут, посолить.", "Смешать с готовой пастой, посыпать сыром."],
    tip: "Соус можно приготовить на 2 дня и хранить отдельно от пасты." },
  { id: "pollock_veg", name: "Минтай с овощами и рисом", meal: "u", equip: ["oven", "aero", "stove", "multi"], active: 10, total: 30, keep: 2, freezable: false, protein: "fish", cats: ["fish", "veg", "cereal"], photo: "",
    ingredients: { pollock: 170, frozen_veg: 150, rice: 65, oil: 5, spices: 1 },
    steps: ["Рис сварить 15 минут.", "Минтая посолить и запечь с овощами 20 минут при 200 °C.", "Подать вместе."],
    tip: "Замороженные овощи выкладывайте на противень без разморозки." },
  { id: "pink_salmon_rice", name: "Горбуша с рисом и брокколи", meal: "u", equip: ["oven", "aero"], active: 10, total: 30, keep: 2, freezable: false, protein: "fish", cats: ["fish", "veg"], photo: "",
    ingredients: { pink_salmon: 160, rice: 65, broccoli: 130, oil: 5, spices: 1 },
    steps: ["Рис сварить, брокколи отварить 4 минуты.", "Рыбу запечь 18–20 минут при 200 °C.", "Подать с рисом и брокколи."],
    tip: "Не пересушивайте горбушу — 18 минут достаточно." },
  { id: "salmon_spinach", name: "Сёмга со шпинатом и грибами в сливках", meal: "u", equip: ["stove", "oven", "aero"], active: 12, total: 35, keep: 2, freezable: false, protein: "fish", cats: ["fish", "veg"], photo: "img/salmon-spinach.jpg",
    ingredients: { salmon: 160, spinach: 80, mushrooms: 80, cream: 55, potato: 170, oil: 4, spices: 1 },
    steps: ["Картофель отварить или запечь.", "Грибы обжарить 4 минуты, добавить сливки и шпинат.", "Сёмгу обжарить по 3 минуты с каждой стороны.", "Подать рыбу на овощной подушке."],
    tip: "Шпинат можно заменить на замороженную овощную смесь." },
  { id: "shrimp_pasta", name: "Паста с креветками и томатами", meal: "u", equip: ["stove"], active: 12, total: 25, keep: 1, freezable: false, protein: "seafood", cats: ["fish", "pasta"], photo: "",
    ingredients: { pasta: 90, shrimp: 110, tomato: 100, cream: 40, garlic: 3, oil: 5, cheese: 10, herbs: 3, spices: 1 },
    steps: ["Пасту сварить по инструкции.", "Креветки обжарить 2 минуты с чесноком.", "Добавить помидоры и сливки, прогреть 3 минуты.", "Смешать с пастой, посыпать сыром."],
    tip: "Креветки готовятся очень быстро — не передержите." },
  { id: "pork_cabbage", name: "Свинина с тушёной капустой", meal: "u", equip: ["stove", "multi"], active: 15, total: 60, keep: 3, freezable: true, protein: "pork", cats: ["meat", "veg"], photo: "",
    ingredients: { pork_shoulder: 130, cabbage: 200, carrot: 40, onion: 25, tomato_paste: 12, potato: 150, oil: 5, spices: 1 },
    steps: ["Мясо обжарить 5 минут, добавить лук и морковь.", "Добавить капусту, картофель, томатную пасту и воду.", "Тушить 35–40 минут под крышкой."],
    tip: "Капуста даёт объём и сытость при небольшом количестве мяса." },
  { id: "ribs_potato", name: "Свиные рёбрышки с картофелем", meal: "u", equip: ["oven", "aero"], active: 10, total: 65, keep: 2, freezable: true, protein: "pork", cats: ["meat", "veg"], photo: "",
    ingredients: { pork_ribs: 220, potato: 200, tomato_paste: 12, oil: 5, spices: 1 },
    steps: ["Рёбрышки натереть специями и томатной пастой.", "Выложить с картофелем на противень.", "Запекать 50–55 минут при 190 °C."],
    tip: "Запекание почти без участия — удобно для занятых вечеров." },
  { id: "veg_stew", name: "Овощное рагу с фасолью", meal: "u", equip: ["stove", "multi"], active: 15, total: 40, keep: 3, freezable: true, protein: "legume", cats: ["veg", "legume"], photo: "",
    ingredients: { potato: 150, zucchini: 130, eggplant: 100, tomato: 100, bell_pepper: 60, beans_can: 100, carrot: 40, onion: 25, oil: 8, garlic: 2, herbs: 5, spices: 1 },
    steps: ["Лук, морковь и перец обжарить 5 минут.", "Добавить кабачки, баклажаны, картофель и помидоры.", "Тушить 20 минут, в конце добавить фасоль и зелень."],
    tip: "Отличное блюдо для заготовки: на следующий день ещё вкуснее." },
  { id: "chickpea_rice", name: "Нут с овощами и рисом", meal: "u", equip: ["stove", "multi"], active: 12, total: 40, keep: 3, freezable: true, protein: "legume", cats: ["veg", "legume", "cereal"], photo: "",
    ingredients: { chickpeas_can: 140, rice: 60, frozen_veg: 120, tomato_paste: 15, onion: 25, oil: 6, spices: 1 },
    steps: ["Рис сварить 15 минут.", "Лук обжарить, добавить овощную смесь, нут и томатную пасту.", "Прогреть 10 минут и смешать с рисом."],
    tip: "Дешёвый и сытный ужин, хорошо переносит разогрев." },
  { id: "frittata", name: "Фриттата с овощами и картофелем", meal: "u", equip: ["oven", "stove", "multi", "aero"], active: 10, total: 30, keep: 2, freezable: true, protein: "eggs", cats: ["eggs", "veg"], photo: "",
    ingredients: { eggs: 2, milk: 30, potato: 150, bell_pepper: 60, tomato: 60, cheese: 20, oil: 4, herbs: 4, spices: 1 },
    steps: ["Картофель нарезать тонко и прогреть 5 минут.", "Добавить овощи, залить яйцами с молоком.", "Готовить под крышкой или в духовке 15 минут, посыпать сыром."],
    tip: "Хороший способ доесть овощи с прошлого ужина." },
  { id: "golubtsy", name: "Ленивые голубцы", meal: "u", equip: ["stove", "oven", "multi", "aero"], active: 18, total: 50, keep: 2, freezable: true, protein: "chicken", cats: ["chicken", "veg"], photo: "",
    ingredients: { chicken_mince: 110, cabbage: 120, rice: 35, onion: 20, carrot: 25, tomato_paste: 15, sour_cream: 20, oil: 4, spices: 1 },
    steps: ["Капусту нарезать и прогреть 5 минут.", "Смешать фарш, рис, лук и капусту.", "Сформировать ленивые голубцы, залить соусом из томата и сметаны.", "Тушить 25 минут."],
    tip: "Можно запечь в форме под фольгой — активное время меньше." },
  { id: "potato_casserole", name: "Картофельная запеканка с фаршем", meal: "u", equip: ["oven", "aero", "multi"], active: 15, total: 55, keep: 2, freezable: true, protein: "beef", cats: ["meat", "veg"], photo: "",
    ingredients: { potato: 220, beef_mince: 100, onion: 25, cheese: 20, milk: 40, butter: 8, oil: 3, spices: 1 },
    steps: ["Картофель отварить и размять с молоком и маслом.", "Фарш с луком обжарить 7 минут.", "Собрать слоями, посыпать сыром.", "Запекать 25 минут при 190 °C."],
    tip: "Половину можно заморозить порционно." },
  { id: "fish_cutlets", name: "Котлеты из минтая с картофелем", meal: "u", equip: ["stove", "oven", "aero"], active: 18, total: 35, keep: 2, freezable: true, protein: "fish", cats: ["fish", "veg"], photo: "",
    ingredients: { pollock: 150, bread: 20, milk: 20, eggs: 0.2, onion: 20, potato: 200, oil: 5, spices: 1 },
    steps: ["Минтай измельчить, смешать с хлебом, молоком, яйцом и луком.", "Сформировать котлеты и обжарить по 4 минуты.", "Подать с картофелем."],
    tip: "Рыбные котлеты хорошо держат форму после заморозки." },
  { id: "chicken_veg_ragu", name: "Курица с овощным рагу", meal: "u", equip: ["stove", "multi", "aero"], active: 14, total: 40, keep: 2, freezable: true, protein: "chicken", cats: ["chicken", "veg"], photo: "",
    ingredients: { chicken_fillet: 150, zucchini: 100, eggplant: 80, tomato: 100, bell_pepper: 50, onion: 20, oil: 7, herbs: 4, spices: 1 },
    steps: ["Курицу нарезать и обжарить 7 минут.", "Добавить овощи и тушить 15 минут.", "Посыпать зеленью."],
    tip: "Овощи берите те, что остались в холодильнике." },
  { id: "lazy_pilaf", name: "Плов с курицей", meal: "u", equip: ["stove", "multi"], active: 15, total: 50, keep: 3, freezable: true, protein: "chicken", cats: ["chicken", "cereal", "veg"], photo: "",
    ingredients: { chicken_thigh: 130, rice: 70, carrot: 60, onion: 35, oil: 10, garlic: 3, spices: 1 },
    steps: ["Курицу обжарить 5 минут, добавить лук и морковь.", "Всыпать рис, влить воду 1:2, добавить чеснок.", "Готовить под крышкой 25 минут."],
    tip: "Не перемешивайте плов во время готовки — рис останется рассыпчатым." },
  { id: "buck_mushrooms", name: "Гречка с грибами и луком", meal: "u", equip: ["stove", "multi"], active: 12, total: 30, keep: 2, freezable: true, protein: "veg", cats: ["cereal", "veg"], photo: "",
    ingredients: { buckwheat: 75, mushrooms: 120, onion: 35, carrot: 40, oil: 8, herbs: 5, spices: 1 },
    steps: ["Гречку отварить до готовности.", "Грибы с луком и морковью обжарить 10 минут.", "Смешать, добавить зелень и специи."],
    tip: "Постное и безглютеновое блюдо; хорошо разогревается на следующий день." },
  { id: "stew_cabbage_mush", name: "Тушёная капуста с картофелем и грибами", meal: "u", equip: ["stove", "multi"], active: 12, total: 40, keep: 3, freezable: true, protein: "veg", cats: ["veg"], photo: "",
    ingredients: { cabbage: 220, potato: 180, mushrooms: 100, carrot: 40, onion: 25, tomato_paste: 15, oil: 8, herbs: 5, spices: 1 },
    steps: ["Лук и морковь прогреть 4 минуты, добавить грибы.", "Выложить нарезанную капусту и картофель, влить полстакана воды.", "Добавить томатную пасту и тушить под крышкой 25 минут."],
    tip: "Без мяса и молочного — сытный овощной ужин из доступных продуктов." }
];

// нормализация: удобные поля
RECIPES.forEach(r => { r.active = +r.active; r.total = +r.total; r.keep = +r.keep; });

// Порции в базе заданы «на небольшую порцию»; приводим к полноценной взрослой порции.
const MEAL_SCALE = { z: 1.15, s: 2.0, u: 1.32 };
for (const r of RECIPES) {
  for (const id of Object.keys(r.ingredients)) {
    if (id === "spices") continue;
    const p = PRODUCTS[id];
    let q = r.ingredients[id] * MEAL_SCALE[r.meal];
    if (p.unit === "pcs") q = Math.max(0.5, Math.round(q * 2) / 2);
    else if (q >= 50) q = Math.round(q / 5) * 5;
    else q = Math.round(q);
    r.ingredients[id] = q;
  }
}

function productKbju(id, qty) {
  const p = PRODUCTS[id];
  if (!p) return [0, 0, 0, 0];
  if (p.unit === "pcs") return p.kbju.map(v => v * qty);
  return p.kbju.map(v => v * qty / 100);
}

function recipeKbju(recipe) {
  const k = [0, 0, 0, 0];
  for (const [id, qty] of Object.entries(recipe.ingredients)) {
    productKbju(id, qty).forEach((v, i) => { k[i] += v; });
  }
  return k.map(v => Math.round(v));
}

function recipeBaseCost(recipe) {
  let cost = 0;
  for (const [id, qty] of Object.entries(recipe.ingredients)) {
    const p = PRODUCTS[id];
    if (!p) continue;
    cost += p.price * qty / p.pack;
  }
  return cost;
}

function recipeTags(recipe) {
  const t = new Set();
  for (const id of Object.keys(recipe.ingredients)) {
    (PRODUCTS[id]?.tags || []).forEach(x => t.add(x));
  }
  return t;
}
