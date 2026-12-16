/* Стол на неделю — интерфейс планировщика: анкета, меню, покупки, заготовки, экономия. */
(() => {
  'use strict';

  // ── константы ───────────────────────────────────────────────
  const STORAGE_KEY = 'stol_week_v1';
  const PRICE_TABLE = {
    date: '16.12.2026', iso: '2026-12-16',
    title: 'Ручная таблица цен по Москве',
    source: 'Ориентир: магазины у дома и сети; сверка с публикациями Мосстата по городу Москве',
    note: 'Цены за упаковку без персональных скидок; не оферта — проверяйте ценники.'
  };
  const DAY_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const DAY_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
  const DAY_PREP = ['в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу', 'в воскресенье'];
  const MONTH_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MONTH_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const MEALS = ['z', 's', 'u'];
  const MEAL_LABEL = { z: 'Завтрак', s: 'Обед', u: 'Ужин' };
  const MEAL_LOWER = { z: 'завтрак', s: 'обед', u: 'ужин' };
  const UNIT = { g: 'г', ml: 'мл', pcs: 'шт' };
  const TABS = ['today', 'week', 'shop', 'cook', 'money'];
  const CAL_OPTIONS = [
    { v: 1700, label: '1700 ккал — лёгкий' },
    { v: 2000, label: '2000 ккал — средний' },
    { v: 2300, label: '2300 ккал — плотный' }
  ];
  const GOAL_GROUPS = {
    family: { label: 'Семейный досуг' },
    home: { label: 'Для дома' },
    personal: { label: 'Личные цели' }
  };
  const GOAL_PRESETS = [
    { id: 'cinema', group: 'family', icon: '🎬', title: 'Семейный выход в кино', desc: '3 билета, попкорн и кафе после сеанса', price: 5600, source: 'Кинотеатры и кафе Москвы, ориентир на троих', date: '16.12.2026' },
    { id: 'boardgame', group: 'family', icon: '🎲', title: 'Настольная игра', desc: 'Новинка для семейных вечеров', price: 2500, source: '«Лавка игр», средний ценник', date: '16.12.2026' },
    { id: 'containers', group: 'home', icon: '🥡', title: 'Контейнеры для заморозки, 10 шт.', desc: 'Чтобы заготовки хранились удобно', price: 1900, source: 'Маркетплейсы, средний ценник', date: '16.12.2026' },
    { id: 'blender', group: 'home', icon: '🥤', title: 'Погружной блендер', desc: 'Для супов-пюре и смузи', price: 5600, source: 'Сети электроники, базовая модель', date: '16.12.2026' },
    { id: 'spa', group: 'personal', icon: '💆', title: 'Час заботы о себе', desc: 'Массаж или спа-программа', price: 3500, source: 'Студии Москвы, средний чек', date: '16.12.2026' },
    { id: 'books', group: 'personal', icon: '📚', title: 'Три новые книги', desc: 'Для спокойных вечеров', price: 1800, source: 'Крупные книжные сети, средний чек', date: '16.12.2026' }
  ];
  const GALLERY_META = {
    chicken_noodle: 'Домашний куриный суп с лапшой и зеленью — согревает и хорошо разогревается.',
    bolognese: 'Говяжий фарш, томаты и травы: соус, который просит добавки.',
    chicken_cutlets: 'Мягкие куриные котлеты с картофелем — сытный ужин с минимумом активной готовки.',
    salmon_spinach: 'Рыбный ужин на неделе: сёмга, шпинат и немного сливок.',
    pumpkin_soup: 'Бархатистый суп-пюре из тыквы с креветками — ярко и необычно.',
    mushroom_soup: 'Грибной крем-суп с картофелем: просто, тепло и по-домашнему.'
  };

  // ── утилиты ─────────────────────────────────────────────────
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const nf = new Intl.NumberFormat('ru-RU');
  const round2 = v => Math.round(v * 100) / 100;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clone = v => JSON.parse(JSON.stringify(v));
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
  const money = v => `${nf.format(Math.round(Number(v) || 0))} ₽`;
  const signedMoney = v => Math.abs(v) < 0.5 ? '0 ₽' : (v > 0 ? `+${money(v)}` : `−${money(-v)}`);
  const fmtQty = v => {
    const n = Number(v) || 0;
    const a = Math.abs(n);
    if (a >= 100 || Math.abs(n - Math.round(n)) < 0.005) return nf.format(Math.round(n));
    return nf.format(Number(n.toFixed(2)));
  };
  function plural(n, one, few, many) {
    const a = Math.abs(Math.round(n)) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  let uidCounter = 0;
  const uid = prefix => `${prefix}_${Date.now().toString(36)}${(uidCounter++).toString(36)}`;
  const pad2 = n => String(n).padStart(2, '0');
  const todayIdx = () => (new Date().getDay() + 6) % 7;
  function weekDates() {
    const now = new Date();
    const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayIdx());
    return Array.from({ length: 7 }, (_, i) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i));
  }
  function dayDateLabel(day, short = false) {
    const dt = weekDates()[day];
    return `${dt.getDate()} ${short ? MONTH_SHORT[dt.getMonth()] : MONTH_GEN[dt.getMonth()]}`;
  }
  function priceFreshness() {
    const d = new Date(`${PRICE_TABLE.iso}T00:00:00`);
    const now = new Date();
    const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.floor((cur - d) / 86400000);
    return { days, stale: days > 14, future: days < 0 };
  }
  function toast(msg) {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('is-on'), 3600);
  }

  // ── цели ────────────────────────────────────────────────────
  function goalFromPreset(id) {
    const p = GOAL_PRESETS.find(x => x.id === id) || GOAL_PRESETS[0];
    return { id: p.id, group: p.group, icon: p.icon, title: p.title, price: p.price, source: p.source, date: p.date, custom: false, priceCustom: false, deposited: 0 };
  }
  function weeksFor(remaining, saving) {
    if (remaining <= 0.5) return 0;
    if (saving == null || !(saving > 0)) return null;
    return Math.max(1, Math.ceil((remaining - 1e-9) / saving));
  }
  function weeksText(weeks) {
    if (weeks == null) return 'срок не рассчитан';
    if (weeks === 0) return 'уже накоплено';
    return `${weeks} ${plural(weeks, 'неделя', 'недели', 'недель')}`;
  }

  // ── состояние ───────────────────────────────────────────────
  function blankMember(name = '') {
    return { id: uid('m'), name, age: 'adult', portion: 1, meals: { z: true, s: true, u: true }, fav: [], dislikes: [], exclude: [] };
  }
  function makeNewState() {
    return {
      version: 1, onboarded: false,
      members: [blankMember('Вы')],
      budget: 8000, usual: 9000, mode: 'budget',
      weekdayLimit: 35, weekendLimit: 70, calorieTarget: 2000,
      cooking: 'every2', equipment: ['oven', 'multi'], pantry: {},
      priceOverrides: {}, pinned: { z: [], s: [], u: [] }, plan: null,
      tab: 'today', day: todayIdx(), checks: {},
      actual: { receipts: '', extra: '' },
      goal: goalFromPreset('cinema'), goalGroup: 'family',
      quickNote: null
    };
  }
  function makeDemoState() {
    const st = makeNewState();
    st.members = [
      { id: 'demo_a', name: 'Анна', age: 'adult', portion: 1, meals: { z: true, s: true, u: true }, fav: ['chicken', 'veg'], dislikes: [], exclude: [] },
      { id: 'demo_b', name: 'Виктор', age: 'adult', portion: 1, meals: { z: true, s: true, u: true }, fav: ['meat', 'fish'], dislikes: ['mushrooms'], exclude: [] },
      { id: 'demo_c', name: 'Миша', age: 'child', portion: 0.75, meals: { z: true, s: true, u: true }, fav: ['chicken', 'pasta'], dislikes: ['onion'], exclude: [] }
    ];
    st.budget = 8000; st.usual = 9000; st.mode = 'budget';
    st.weekdayLimit = 35; st.weekendLimit = 70; st.calorieTarget = 2000;
    st.cooking = 'every2'; st.equipment = ['oven', 'multi'];
    st.pantry = { buckwheat: 300, eggs: 4 };
    st.onboarded = true;
    st.tab = 'today'; st.day = todayIdx();
    return st;
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const st = makeNewState();
    st.onboarded = raw.onboarded != null ? !!raw.onboarded : !!raw.plan;
    if (Array.isArray(raw.members) && raw.members.length) {
      st.members = raw.members.slice(0, 12).map(m => {
        const age = AGE_GROUPS[m.age] ? m.age : 'adult';
        const meals = m.meals || {};
        const arr = (list, allowed) => Array.isArray(list) ? list.filter(x => allowed.includes(x)) : [];
        const portion = Number(m.portion);
        return {
          id: String(m.id || uid('m')), name: String(m.name ?? '').slice(0, 40), age,
          portion: isFinite(portion) ? clamp(portion, 0.25, 3) : AGE_GROUPS[age].portion,
          meals: { z: !!meals.z, s: !!meals.s, u: !!meals.u },
          fav: arr(m.fav, FAVORITES.map(x => x.id)),
          dislikes: arr(m.dislikes, DISLIKES.map(x => x.id)),
          exclude: arr(m.exclude, EXCLUSIONS.map(x => x.id))
        };
      });
    }
    if (raw.budget != null && isFinite(+raw.budget)) st.budget = clamp(+raw.budget, 0, 1e7);
    if (raw.usual != null && isFinite(+raw.usual)) st.usual = clamp(+raw.usual, 0, 1e7);
    if (raw.mode === 'spend' || raw.mode === 'budget') st.mode = raw.mode;
    if (isFinite(+raw.weekdayLimit)) st.weekdayLimit = clamp(+raw.weekdayLimit, 5, 180);
    if (isFinite(+raw.weekendLimit)) st.weekendLimit = clamp(+raw.weekendLimit, 10, 300);
    if (CAL_OPTIONS.some(o => o.v === +raw.calorieTarget)) st.calorieTarget = +raw.calorieTarget;
    if (['daily', 'every2', 'prep'].includes(raw.cooking)) st.cooking = raw.cooking;
    if (Array.isArray(raw.equipment)) st.equipment = [...new Set(raw.equipment.filter(k => k !== 'stove' && EQUIPMENT[k]))];
    st.pantry = {};
    if (raw.pantry && typeof raw.pantry === 'object') for (const [pid, q] of Object.entries(raw.pantry)) {
      if (PRODUCTS[pid] && isFinite(+q) && +q > 0) st.pantry[pid] = round2(Math.min(+q, 100000));
    }
    st.priceOverrides = {};
    if (raw.priceOverrides && typeof raw.priceOverrides === 'object') for (const [pid, p] of Object.entries(raw.priceOverrides)) {
      if (PRODUCTS[pid] && isFinite(+p) && +p > 0) st.priceOverrides[pid] = round2(+p);
    }
    st.pinned = { z: [], s: [], u: [] };
    if (raw.pinned && typeof raw.pinned === 'object') for (const meal of MEALS) {
      if (Array.isArray(raw.pinned[meal])) st.pinned[meal] = [...new Set(raw.pinned[meal])].filter(id => RECIPES.some(r => r.id === id && r.meal === meal));
    }
    if (raw.plan && Array.isArray(raw.plan.breakfasts) && raw.plan.breakfasts.length === 7 && Array.isArray(raw.plan.lunches) && Array.isArray(raw.plan.dinners)) {
      const p = clone(raw.plan);
      const idsOk = [...p.breakfasts, ...p.lunches.map(g => g.recipe), ...p.dinners.map(g => g.recipe)].every(id => !id || RECIPES.some(r => r.id === id));
      if (idsOk) {
        st.plan = p;
        st.calorieTarget = +raw.calorieTarget || st.calorieTarget;
        st.plan = Planner.finalize(st, st.plan);
      }
    }
    st.checks = {};
    if (raw.checks && typeof raw.checks === 'object') for (const [pid, v] of Object.entries(raw.checks)) if (PRODUCTS[pid] && v) st.checks[pid] = true;
    const actual = raw.actual || {};
    st.actual = { receipts: actual.receipts != null ? String(actual.receipts) : '', extra: actual.extra != null ? String(actual.extra) : '' };
    if (raw.goal && typeof raw.goal === 'object' && raw.goal.title) {
      const g = raw.goal;
      const preset = GOAL_PRESETS.find(p => p.id === g.id);
      st.goal = {
        id: String(g.id || 'custom'), group: GOAL_GROUPS[g.group] ? g.group : (preset ? preset.group : 'personal'),
        icon: String(g.icon || (preset ? preset.icon : '🎯')).slice(0, 8), title: String(g.title).slice(0, 80),
        price: Math.max(0, isFinite(+g.price) ? +g.price : 0),
        source: String(g.source || 'Ваша цена').slice(0, 140), date: String(g.date || '—').slice(0, 40),
        custom: !!g.custom, priceCustom: !!g.priceCustom, deposited: Math.max(0, isFinite(+g.deposited) ? +g.deposited : 0)
      };
    }
    if (raw.goalGroup && GOAL_GROUPS[raw.goalGroup]) st.goalGroup = raw.goalGroup;
    st.quickNote = typeof raw.quickNote === 'string' ? raw.quickNote : null;
    st.tab = 'today'; st.day = todayIdx();
    return st;
  }

  function loadState() {
    try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? normalizeState(JSON.parse(raw)) : null; }
    catch (err) { console.warn('Не удалось прочитать данные планировщика', err); return null; }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (err) { console.warn('Не удалось сохранить данные планировщика', err); }
  }

  const stored = loadState();
  let state = stored || makeNewState();
  const ui = { recipe: null, settings: null, settingsError: null, pendingDeposit: null, depositDraft: '' };
  let galleryRendered = false;

  // ── работа с планом ─────────────────────────────────────────
  function cleanPinned() {
    for (const meal of MEALS) {
      const arr = state.pinned[meal] || (state.pinned[meal] = []);
      state.pinned[meal] = [...new Set(arr)].filter(id => {
        const r = RECIPES.find(x => x.id === id);
        return !!r && r.meal === meal && Planner.recipeAllowed(state, r);
      });
    }
  }
  function currentNeeds() {
    return state.plan ? Planner.aggregateNeeds(state, state.plan) : {};
  }
  function pruneChecks() {
    const needs = currentNeeds();
    for (const pid of Object.keys(state.checks || {})) if (!(needs[pid] > 1e-9)) delete state.checks[pid];
  }
  function regenerate(avoid = false) {
    if (!state.plan) avoid = false;
    cleanPinned();
    const oldReceipt = state.plan ? Planner.calcShopping(state, state.plan).receipt : null;
    const res = Planner.generate(state, avoid ? { avoid: state.plan.signature } : {});
    if (!res || !res.plan) return null;
    state.plan = res.plan;
    state.quickNote = null;
    pruneChecks();
    ui.pendingDeposit = null;
    saveState();
    return { res, oldReceipt };
  }
  function planInputs(st) {
    return JSON.stringify({
      members: st.members.map(m => ({ portion: +m.portion, meals: m.meals, fav: [...m.fav].sort(), dislikes: [...m.dislikes].sort(), exclude: [...m.exclude].sort() })),
      budget: +st.budget || 0, mode: st.mode, weekdayLimit: +st.weekdayLimit, weekendLimit: +st.weekendLimit,
      calorieTarget: +st.calorieTarget, cooking: st.cooking, equipment: [...(st.equipment || [])].sort()
    });
  }
  function logPriceFreshnessText() {
    const f = priceFreshness();
    if (f.stale) return 'Таблице цен больше 14 дней — проверьте актуальные цены в магазинах.';
    return '';
  }
  function priceMetaLabel() {
    return `Цены: ручная таблица, Москва · ${PRICE_TABLE.date}`;
  }

  // ── производные данные ──────────────────────────────────────
  function getActual() {
    const rawR = state.actual && state.actual.receipts != null ? String(state.actual.receipts) : '';
    const rawE = state.actual && state.actual.extra != null ? String(state.actual.extra) : '';
    const entered = rawR.trim() !== '';
    const receipts = Math.max(0, num(rawR));
    const extra = Math.max(0, num(rawE));
    return { entered, receipts, extra, total: receipts + extra };
  }
  function derive() {
    const plan = state.plan;
    const shop = Planner.calcShopping(state, plan);
    const sessionsInfo = Planner.planSessions(state, plan);
    const kbju = Planner.averageKbju(state, plan);
    const base = { z: Planner.basePortions(state, 'z'), s: Planner.basePortions(state, 's'), u: Planner.basePortions(state, 'u') };
    const eff = { z: Planner.effectivePortions(state, plan, 'z'), s: Planner.effectivePortions(state, plan, 's'), u: Planner.effectivePortions(state, plan, 'u') };
    const budget = Math.max(0, +state.budget || 0);
    const usual = Math.max(0, +state.usual || 0);
    const hasBudget = budget > 0, hasUsual = usual > 0;
    const rem = budget - shop.receipt;
    const savingForecast = hasUsual ? usual - shop.receipt : null;
    const actual = getActual();
    const actualRem = actual.entered && hasBudget ? budget - actual.total : null;
    const actualSaving = actual.entered && hasUsual ? usual - actual.total : null;
    const dates = weekDates();
    const today = todayIdx();
    const day = (Number.isInteger(state.day) && state.day >= 0 && state.day <= 6) ? state.day : today;
    const sessions = sessionsInfo.sessions;
    const upcoming = sessions.map(s => ({ s, dist: s.cookDay < 0 ? 7 - today : ((s.cookDay - today) % 7 + 7) % 7 }))
      .sort((a, b) => a.dist - b.dist || a.s.cookDay - b.s.cookDay)[0] || null;
    return { plan, shop, sessionsInfo, kbju, base, eff, budget, usual, hasBudget, hasUsual, rem, savingForecast, actual, actualRem, actualSaving, dates, today, day, upcoming };
  }
  function prepWhen(cookDay, today = todayIdx()) {
    if (cookDay < 0) return 'в воскресенье, накануне';
    if (cookDay === today) return 'сегодня';
    const dist = ((cookDay - today) % 7 + 7) % 7;
    if (dist === 1) return 'завтра';
    return DAY_PREP[cookDay];
  }
  function pinnedCount() {
    return MEALS.reduce((n, m) => n + ((state.pinned[m] || []).length), 0);
  }
  function remainingShopCount(shop) {
    return shop.rows.filter(r => r.packs > 0 && !state.checks[r.pid]).length;
  }
  function statusLabelCls(item) {
    if (!item) return '';
    return item.status.cls === 'cook' ? 'b-cook' : item.status.cls === 'frz' ? 'b-frz' : 'b-left';
  }
  function whoNames(list, sep = ' и ') {
    const names = [...new Set(list.map(x => x.member.name))];
    if (names.length <= 1) return names[0] || '';
    return names.slice(0, -1).join(', ') + sep + names[names.length - 1];
  }
  function dislikeText(list) {
    const products = [...new Set(list.map(x => x.product.name.toLowerCase()))];
    const many = new Set(list.map(x => x.member.name)).size > 1;
    return `${whoNames(list)} ${many ? 'не любят' : 'не любит'} ${products.join(', ')} — подайте отдельно.`;
  }
  function dishEmoji(r, meal) {
    if (meal === 'z') {
      if (r.cats.includes('cereal')) return '🥣';
      if (r.cats.includes('eggs')) return '🍳';
      if (r.cats.includes('dairy')) return '🥞';
      return '🥣';
    }
    if (r.cats.includes('soup')) return '🍲';
    if (r.cats.includes('pasta')) return '🍝';
    const map = { fish: '🐟', seafood: '🍤', chicken: '🍗', turkey: '🍗', beef: '🥩', pork: '🍖', eggs: '🍳', dairy: '🥘', legume: '🫘', veg: '🥗' };
    return map[r.protein] || (r.cats.includes('veg') ? '🥗' : '🍽️');
  }
  function weekDayList(days) { return days.map(d => DAY_SHORT[d]).join(', '); }

  // ── KPI, мета, вкладки ──────────────────────────────────────
  function renderKpis(d) {
    const { shop, budget, hasBudget, rem, sessionsInfo } = d;
    const cost = $('#kpiCost');
    if (!cost) return;
    if (!hasBudget) {
      cost.className = 'kpi';
      cost.innerHTML = `<small>Корзина на неделю</small><b>${money(shop.receipt)}</b><span>Лимит не задан — укажите бюджет в настройках</span><div class="kpi-bar"><i style="width:0%"></i></div>`;
    } else {
      const ok = rem >= -0.5;
      cost.className = `kpi ${ok ? 'is-ok' : 'is-bad'}`;
      cost.innerHTML = `<small>Корзина на неделю</small><b>${money(shop.receipt)}</b><span>${ok ? `До лимита ${money(Math.max(0, rem))}` : `Перерасход ${money(-rem)}`}</span><div class="kpi-bar"><i style="width:${clamp(shop.receipt / budget * 100, 0, 100).toFixed(1)}%"></i></div>`;
    }

    const eq = (d.base.z + d.base.s + d.base.u) / 3;
    const per = eq > 0 ? shop.receipt / (7 * eq) : null;
    const perEl = $('#kpiPer');
    perEl.className = 'kpi';
    perEl.innerHTML = `<small>На человека в день</small><b>${per != null ? money(per) : '—'}</b><span>в пересчёте на взрослую порцию · семья: ${state.members.length} ${plural(state.members.length, 'человек', 'человека', 'человек')}</span>`;

    const t = d.sessionsInfo;
    const timeEl = $('#kpiTime');
    const badTime = t.overflow.total > 0.5;
    const limitSum = 5 * (+state.weekdayLimit || 35) + 2 * (+state.weekendLimit || 70);
    timeEl.className = `kpi ${badTime ? 'is-bad' : 'is-ok'}`;
    timeEl.innerHTML = `<small>У плиты за неделю</small><b>${Math.round(t.totalMin)} мин</b><span>${badTime ? `Не влезает в лимит: +${Math.round(t.overflow.total)} мин` : `${plural(t.sessions.length, 'заготовка', 'заготовки', 'заготовок')} · ${(t.totalMin / 60).toFixed(1).replace('.', ',')} ч активного времени`}</span><div class="kpi-bar"><i style="width:${clamp(t.totalMin / Math.max(1, limitSum) * 100, 0, 100).toFixed(1)}%"></i></div>`;

    const kb = d.kbju, target = +state.calorieTarget || 2000;
    const kbEl = $('#kpiKcal');
    const kbOk = Math.abs(kb[0] - target) <= target * 0.1;
    kbEl.className = `kpi ${kbOk ? 'is-ok' : 'is-warn'}`;
    kbEl.innerHTML = `<small>Калории на взрослого</small><b>${kb[0]} ккал</b><span>Б ${kb[1]} · Ж ${kb[2]} · У ${kb[3]} · цель ${target} ккал</span><div class="kpi-bar"><i style="width:${clamp(kb[0] / target * 100, 0, 100).toFixed(1)}%"></i></div>`;
  }

  function renderMeta(d) {
    const el = $('#appMeta'); if (!el) return;
    const fresh = priceFreshness();
    const parts = [];
    parts.push(`<span class="meta-chip ${fresh.stale ? 'is-stale' : ''}" title="${esc(PRICE_TABLE.source)}. ${esc(PRICE_TABLE.note)}">${esc(priceMetaLabel())}${fresh.stale ? ' · могли устареть' : ''}</span>`);
    parts.push(`<span class="meta-chip">Семья: ${state.members.length} ${plural(state.members.length, 'человек', 'человека', 'человек')} · обед ${fmtQty(d.base.s)} порц. · ужин ${fmtQty(d.base.u)} порц.</span>`);
    if (d.upcoming) {
      const s = d.upcoming.s;
      parts.push(`<span class="meta-chip">Ближайшая заготовка: <b>${esc(prepWhen(s.cookDay))}</b> · ${s.active} мин · ${s.items.length} ${plural(s.items.length, 'блюдо', 'блюда', 'блюд')}</span>`);
    } else {
      parts.push(`<span class="meta-chip">Заготовок на неделе нет — только завтраки и разогрев</span>`);
    }
    const pinned = pinnedCount();
    parts.push(`<span class="meta-note">${pinned ? `Закреплено блюд: ${pinned} · ` : ''}${state.actual && getActual().entered ? 'Показан факт по чекам' : 'Показан прогноз по плану'}</span>`);
    el.innerHTML = parts.join('');
  }

  function syncTabs(d) {
    $$('.app-tab').forEach(b => {
      const on = b.dataset.tab === state.tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const badge = $('#tabShopBadge');
    if (badge && d) { const n = remainingShopCount(d.shop); badge.textContent = n ? String(n) : ''; }
    $$('#mobileNav [data-mtab]').forEach(b => b.classList.toggle('is-on', b.dataset.mtab === state.tab));
  }

  function panelHtml(tab, d) {
    if (tab === 'today') return todayHtml(d);
    if (tab === 'week') return weekHtml(d);
    if (tab === 'shop') return shopHtml(d);
    if (tab === 'cook') return cookHtml(d);
    if (tab === 'money') return moneyHtml(d);
    return '';
  }
  function renderDerived() {
    if (!state.plan) { renderPlaceholder(); return; }
    const d = derive();
    renderKpis(d); renderMeta(d); syncTabs(d);
    $$('.app-panel').forEach(p => p.classList.toggle('is-on', p.dataset.panel === state.tab));
    const target = document.getElementById(`panel-${state.tab}`);
    if (target) target.innerHTML = panelHtml(state.tab, d);
  }
  function renderPlaceholder() {
    const emptyKpi = (id, title) => { const el = document.getElementById(id); if (el) { el.className = 'kpi'; el.innerHTML = `<small>${title}</small><b>—</b><span>Заполните анкету</span>`; } };
    emptyKpi('kpiCost', 'Корзина на неделю'); emptyKpi('kpiPer', 'На человека в день'); emptyKpi('kpiTime', 'У плиты за неделю'); emptyKpi('kpiKcal', 'Калории на взрослого');
    const meta = $('#appMeta'); if (meta) meta.innerHTML = '<span class="meta-chip">Анкета ещё не заполнена</span><span class="meta-note">Данные останутся в вашем браузере</span>';
    $$('.app-tab').forEach(b => { b.classList.toggle('is-on', b.dataset.tab === 'today'); b.setAttribute('aria-selected', b.dataset.tab === 'today' ? 'true' : 'false'); });
    const badge = $('#tabShopBadge'); if (badge) badge.textContent = '';
    $$('#mobileNav [data-mtab]').forEach(b => b.classList.toggle('is-on', b.dataset.mtab === 'today'));
    $$('.app-panel').forEach(p => p.classList.toggle('is-on', p.dataset.panel === 'today'));
    const panel = $('#panel-today');
    if (panel) panel.innerHTML = `<div class="empty-panel"><b>Соберём меню под вашу семью</b><br><br>Ответьте на несколько вопросов о семье, бюджете и времени — планировщик подберёт блюда на неделю, посчитает покупки и заготовки.<br><br><button class="btn btn-primary" type="button" data-action="settings">Открыть анкету</button></div>`;
  }

  // ── Сегодня ─────────────────────────────────────────────────
  function dayStripHtml(d) {
    return `<div class="day-strip" role="tablist" aria-label="Дни недели">${DAY_SHORT.map((name, i) => `
      <button class="day-chip ${i === d.day ? 'is-on' : ''}" type="button" role="tab" aria-selected="${i === d.day}" data-action="pick-day" data-day="${i}">
        ${i === d.today ? '<span class="today-dot" aria-hidden="true"></span>' : ''}
        <b>${name}</b><small>${i === d.today ? 'сегодня' : dayDateLabel(i, true)}</small>
      </button>`).join('')}</div>`;
  }

  function dishCardHtml(d, meal, day, item) {
    const plan = d.plan;
    if (!item) {
      const noEaters = d.base[meal] <= 0;
      const extra = noEaters ? 'Никто из семьи не ест этот приём пищи — порции на него не считаются.' : 'Под ваши ограничения и технику не нашлось подходящего блюда. Измените настройки или ослабьте ограничения.';
      return `<div class="empty-meal"><div><b>${MEAL_LABEL[meal]} не запланирован</b><br><span style="font-size:13.5px">${extra}</span></div></div>`;
    }
    const r = item.recipe;
    const pinned = (state.pinned[meal] || []).includes(r.id);
    const disliked = Planner.whoDislikes(state, r, meal);
    const baked = r.equip.includes('oven') || r.equip.includes('aero');
    const photo = r.photo
      ? `<div class="dish-photo"><img src="${esc(r.photo)}" alt="${esc(r.name)}" loading="lazy"><span class="dish-meal-tag">${MEAL_LABEL[meal]}</span></div>`
      : `<div class="dish-photo"><div class="dish-art" aria-hidden="true">${dishEmoji(r, meal)}</div><span class="dish-meal-tag">${MEAL_LABEL[meal]}</span></div>`;
    const g = item.group;
    let desc = '';
    if (g) {
      const daysList = weekDayList(g.days);
      if (item.cookDay === day) desc = `Общая заготовка на ${g.days.length} ${plural(g.days.length, 'день', 'дня', 'дней')}: готовим ${DAY_PREP[g.cookDay]} сразу на ${daysList}.`;
      else if (item.cookDay < 0) desc = `Приготовили в воскресенье, накануне, сразу на ${g.days.length} ${plural(g.days.length, 'день', 'дня', 'дней')} (${daysList}). Сегодня остаётся разогреть.`;
      else desc = `Приготовили ${DAY_PREP[item.cookDay]} сразу на ${g.days.length} ${plural(g.days.length, 'день', 'дня', 'дней')} (${daysList}). Сегодня остаётся разогреть.`;
      if (g.days.length > r.keep) desc += ' Дальние порции — из морозилки.';
    } else if (meal === 'z') {
      desc = r.active <= 5 ? 'Быстрый завтрак: собрать и подать.' : 'Готовим свежим утром.';
    }
    return `<article class="dish-card">
      ${photo}
      <div class="dish-body">
        <div class="dish-badges">
          <span class="badge ${statusLabelCls(item)}">${esc(item.status.label)}</span>
          ${pinned ? '<span class="badge b-frz">в меню закреплено</span>' : ''}
          ${disliked.length ? '<span class="badge b-soft">подать отдельно</span>' : ''}
        </div>
        <h3 class="dish-title">${esc(r.name)}</h3>
        <div class="dish-desc">${esc(desc)}${disliked.length ? `<span class="dislike-line">${esc(dislikeText(disliked))}</span>` : ''}</div>
        <div class="dish-meta">
          <span>У плиты: <b>${r.active} мин</b></span>
          <span title="${baked ? 'Активное время и запекание/тушение; блюдо не нужно постоянно мешать' : 'Полное время приготовления'}">${baked ? 'С запеканием' : 'Всего'}: <b>${r.total} мин</b></span>
          <span>Порций: <b>${fmtQty(d.eff[meal])}</b></span>
        </div>
        <div class="dish-actions">
          <button class="btn btn-primary" type="button" data-action="cook" data-meal="${meal}" data-day="${day}" data-recipe="${esc(r.id)}">Готовить</button>
          <button class="btn btn-outline" type="button" data-action="swap" data-meal="${meal}" data-day="${day}">Заменить</button>
          <button class="btn btn-pin ${pinned ? 'is-on' : ''}" type="button" data-action="pin" data-meal="${meal}" data-recipe="${esc(r.id)}" aria-pressed="${pinned}" title="Закреплённое блюдо сохраняется при пересборке меню">${pinned ? 'Убрать из закреплённых' : 'Оставить в меню'}</button>
        </div>
      </div>
    </article>`;
  }

  function todayHtml(d) {
    const day = d.day, today = d.today, plan = d.plan;
    const meals = Planner.getDayMeals(state, plan, day);
    const kb = Planner.planKbjuDay(state, plan, day);
    const title = `${DAY_FULL[day]}, ${dayDateLabel(day)}`;
    const portionsText = MEALS.map(m => `${MEAL_LOWER[m]} — ${d.base[m] > 0 ? `${fmtQty(d.eff[m])} порц.` : 'никто не ест'}`).join(' · ');
    const load = d.sessionsInfo.loads[day] || 0;
    const daySessions = d.sessionsInfo.sessions.filter(s => s.cookDay === day);
    let note = `<b>${day === today ? 'Сегодня' : 'В этот день'}:</b> ${load > 0 ? `у плиты ${load} мин` : 'у плиты стоять не нужно'}${daySessions.length ? ` · ${daySessions.length} ${plural(daySessions.length, 'заготовка', 'заготовки', 'заготовок')}` : ''}.`;
    if (state.quickNote) note += `<br><span class="quick-note">⚡ ${esc(state.quickNote)}</span>`;
    return `${dayStripHtml(d)}
      <div class="today-head">
        <div>
          <h3 class="today-title">${esc(title)}${day === today ? '<span class="today-tag">сегодня</span>' : '<span class="today-tag">выбранный день</span>'}</h3>
          <div class="today-sub">${portionsText}</div>
        </div>
        <div class="today-kbju" aria-label="КБЖУ на день">
          <span><b>${kb[0]}</b> ккал</span><span><b>Б ${kb[1]}</b> г</span><span><b>Ж ${kb[2]}</b> г</span><span><b>У ${kb[3]}</b> г</span>
        </div>
      </div>
      <div class="meal-list">${MEALS.map(m => dishCardHtml(d, m, day, meals[m])).join('')}</div>
      <div class="today-note">
        <span>${note}</span>
        <div class="today-note-actions">
          <button class="btn btn-outline btn-sm" type="button" data-action="quick" title="Подобрать на ужин быстрое блюдо без запрещённых продуктов">Есть 10 минут</button>
          <button class="btn btn-ghost btn-sm" type="button" data-action="shuffle">Другой вариант</button>
        </div>
      </div>`;
  }

  // ── Вся неделя ──────────────────────────────────────────────
  function weekHtml(d) {
    const plan = d.plan;
    const dinners = plan.dinners;
    const uniqDinners = new Set(dinners.map(g => g.recipe)).size;
    const dinnerDays = dinners.reduce((n, g) => n + g.days.length, 0);
    const fishDays = dinners.reduce((n, g) => n + ((['fish', 'seafood'].includes(Planner.R[g.recipe].protein)) ? g.days.length : 0), 0);
    const lightDays = dinners.reduce((n, g) => n + ((['veg', 'legume'].includes(Planner.R[g.recipe].protein)) ? g.days.length : 0), 0);
    const eve = d.sessionsInfo.loads['-1'] || 0;
    const top = `<div class="week-top">
      <span><b>7 дней одним взглядом:</b> ужины — ${uniqDinners} ${plural(uniqDinners, 'разное блюдо', 'разных блюда', 'разных блюд')} на ${dinnerDays} ${plural(dinnerDays, 'день', 'дня', 'дней')} · рыба и морепродукты — ${fishDays} ${plural(fishDays, 'день', 'дня', 'дней')} · овощные и бобовые — ${lightDays} ${plural(lightDays, 'день', 'дня', 'дней')}</span>
      <span>${eve > 0 ? `Накануне недели (вс): ${eve} мин у плиты` : 'Нажмите на блюдо, чтобы открыть рецепт'}</span>
    </div>`;
    const cols = [];
    for (let day = 0; day < 7; day++) {
      const meals = Planner.getDayMeals(state, plan, day);
      const kb = Planner.planKbjuDay(state, plan, day);
      const load = d.sessionsInfo.loads[day] || 0;
      const lim = Planner.limitFor(state, day);
      const mealHtml = MEALS.map(meal => {
        const item = meals[meal];
        if (!item) return `<div class="wd-empty">${d.base[meal] <= 0 ? 'Никто не ест' : 'Не подобрано'}</div>`;
        const r = item.recipe;
        return `<button class="week-dish" type="button" data-action="cook" data-meal="${meal}" data-day="${day}" data-recipe="${esc(r.id)}">
          <small>${MEAL_LOWER[meal]} · ${r.active} мин</small>
          <b>${esc(r.name)}</b>
          <span class="wd-status ${statusLabelCls(item)}">${esc(item.status.label)}</span>
        </button>`;
      }).join('');
      cols.push(`<div class="week-day ${day === d.today ? 'is-today' : ''}">
        <button class="wd-head" type="button" data-action="open-day" data-day="${day}" title="Открыть этот день">
          <b>${DAY_SHORT[day]}</b><span>${dayDateLabel(day, true)}${day === d.today ? ' · сегодня' : ''}</span>
        </button>
        <div class="wd-meals">${mealHtml}</div>
        <div class="wd-foot ${load > lim ? 'is-over' : ''}" title="${load > lim ? `Лимит ${lim} мин, перебор ${load - lim} мин` : `Лимит ${lim} мин`}">
          <span>У плиты</span><b>${load} мин</b>
        </div>
        <div class="wd-foot"><span>Ккал</span><b>${kb[0]}</b></div>
      </div>`);
    }
    return `${top}<div class="week-grid">${cols.join('')}</div>`;
  }

  // ── Покупки ─────────────────────────────────────────────────
  function shopRowNote(row) {
    const u = UNIT[row.unit] || '';
    const parts = [`нужно ${fmtQty(row.need)} ${u}`];
    if (row.stock > 0.001) parts.push(`из дома ${fmtQty(row.stock)} ${u}`);
    if (row.packs > 0) parts.push(`купить ${fmtQty(row.toBuy)} ${u} → ${row.packs} × ${row.packLabel}`);
    else parts.push('хватает запаса');
    if (row.leftover > 0.01) parts.push(`остаток ${fmtQty(row.leftover)} ${u}`);
    return parts.join(' · ');
  }

  function shopHtml(d) {
    const { shop, budget, hasBudget, rem, actual, hasUsual, savingForecast } = d;
    const over = hasBudget ? shop.receipt - budget : 0;
    const isOver = hasBudget && over > 0.5;
    const fresh = priceFreshness();
    const noPrice = shop.rows.filter(r => r.packs > 0 && !(r.price > 0));
    const head = `<div class="shop-head">
      <div class="sum-card"><small>На кассе — упаковки</small><b>${money(shop.receipt)}</b><span>${plural(shop.packsTotal, 'упаковка', 'упаковки', 'упаковок')} · ${plural(shop.boughtRows, 'позиция', 'позиции', 'позиций')} к покупке</span></div>
      <div class="sum-card"><small>Съедим за неделю</small><b>${money(shop.eaten)}</b><span>по весу нетто, без остатков упаковок</span></div>
      <div class="sum-card"><small>Останется после недели</small><b>${money(shop.leftoverValue)}</b><span>${shop.leftoverValue > 0.5 ? 'перенесём в кладовую на следующую неделю' : 'упаковки уйдут без остатка'}</span></div>
      <div class="sum-card is-budget ${isOver ? 'is-bad' : ''}">
        <small>Бюджет недели</small><b>${hasBudget ? money(budget) : 'не задан'}</b>
        <span>${!hasBudget ? 'Укажите лимит в настройках' : isOver ? `Перерасход ${money(over)}` : `Остаток ${money(Math.max(0, rem))}`}${actual.entered && hasBudget ? ` · по чекам ${actual.total > budget ? `+${money(actual.total - budget)}` : `−${money(budget - actual.total)}`}` : ''}</span>
        <div class="budget-line"><i style="width:${hasBudget ? clamp(shop.receipt / budget * 100, 0, 100).toFixed(1) : 0}%"></i></div>
        ${isOver ? `<div class="budget-actions"><button class="btn btn-primary btn-sm" type="button" data-action="trim-budget">Вернуть в бюджет</button></div>` : ''}
      </div>
    </div>`;

    // что учтено из кладовой
    const used = shop.rows.filter(r => r.stock > 0.001);
    const pantryKeys = Object.keys(state.pantry || {});
    let stockNote = '';
    if (used.length) stockNote = `<div class="stock-note"><b>Учтено из дома:</b>${used.map(r => `<span>${esc(r.name)} — ${fmtQty(r.stock)} ${UNIT[r.unit] || ''}</span>`).join('')}<span style="background:none;padding:0;font-weight:500">уже вычтено из списка</span></div>`;
    else if (pantryKeys.length) stockNote = `<div class="stock-note"><b>Дома есть запасы, но в это меню они не вошли:</b>${pantryKeys.map(pid => `<span>${esc(PRODUCTS[pid].name)} — ${fmtQty(state.pantry[pid])} ${UNIT[PRODUCTS[pid].unit]}</span>`).join('')}</div>`;
    else stockNote = `<div class="stock-note"><b>Кладовая пуста.</b><span style="background:none;padding:0;font-weight:500">Что уже есть дома (крупа, яйца, масло), можно добавить в настройках — список покупок станет короче.</span></div>`;

    const grouped = new Map();
    for (const r of shop.rows) { if (!grouped.has(r.cat)) grouped.set(r.cat, []); grouped.get(r.cat).push(r); }
    const order = [...CAT_ORDER, ...[...grouped.keys()].filter(c => !CAT_ORDER.includes(c))];
    const cols = order.filter(c => grouped.has(c)).map(cat => `<div class="shop-group">
      <h4>${esc(cat)}</h4>
      ${grouped.get(cat).map(r => {
        const checked = !!state.checks[r.pid];
        const done = checked || r.packs === 0;
        const priceVal = r.price > 0 ? r.price : '';
        return `<div class="shop-item ${done ? 'is-done' : ''}" data-shop-row="${esc(r.pid)}">
          <input class="shop-check" type="checkbox" id="check-${esc(r.pid)}" data-shop-check="${esc(r.pid)}" ${checked ? 'checked' : ''} ${r.packs === 0 ? 'disabled title="Хватает запаса — покупать не нужно"' : `aria-label="Куплено: ${esc(r.name)}"`}>
          <div class="si-main"><span class="si-name">${esc(r.name)}</span><span class="si-note">${esc(shopRowNote(r))}</span></div>
          <div class="si-right">
            <label class="price-edit" title="Цена за упаковку, ₽ — можно исправить под свой магазин"><input id="price-${esc(r.pid)}" type="text" inputmode="decimal" value="${esc(priceVal)}" data-price-pid="${esc(r.pid)}" aria-label="Цена упаковки: ${esc(r.name)}" placeholder="—"><span>₽</span></label>
            <div class="si-sum">${r.packs > 0 && r.price > 0 ? money(r.sum) : r.packs > 0 ? '<span style="color:var(--red)">нет цены</span>' : '0 ₽'}<small>${r.packs > 0 ? `${r.packs} × ${esc(r.packLabel)}` : 'не покупаем'}</small></div>
          </div>
        </div>`;
      }).join('')}
    </div>`).join('');

    const anyChecked = Object.keys(state.checks || {}).some(pid => state.checks[pid]);
    const missingNote = noPrice.length ? `<div class="stock-note" style="background:var(--red-soft);border-color:#e8c7bc"><b>Есть позиции без цены.</b><span style="background:none;padding:0;font-weight:500">Впишите цену упаковки — до этого соблюдение лимита не гарантируется.</span></div>` : '';
    const staleNote = fresh.stale ? `<div class="leftover-note" style="color:var(--red)"><b>${esc(logPriceFreshnessText())}</b></div>` : '';
    const footer = `<div class="leftover-note">Цены — ${esc(PRICE_TABLE.title)}, ${esc(PRICE_TABLE.date)}. ${esc(PRICE_TABLE.source)}. ${esc(PRICE_TABLE.note)} Сумма на кассе и стоимость съеденного считаются отдельно: упаковки округляются вверх, а остаток переносится в кладовую.</div>
      ${staleNote}
      <div class="shop-actions">
        <button class="btn btn-outline btn-sm" type="button" data-action="copy-shop">Скопировать список</button>
        ${anyChecked ? '<button class="btn btn-ghost btn-sm" type="button" data-action="clear-checks">Сбросить отметки</button>' : ''}
        ${shop.leftoverValue > 0.5 ? '<button class="btn btn-outline btn-sm" type="button" data-action="carry-leftover" title="Перенести остатки упаковок в кладовую и собрать меню на следующую неделю">Перенести остатки в кладовую</button>' : ''}
        <span class="note">Отметки и цены сохраняются в браузере.</span>
      </div>`;

    return `${head}${stockNote}${missingNote}
      <div class="shop-cols">${cols || '<div class="empty-panel">Список покупок пуст: всё есть дома или в меню нет продуктов.</div>'}</div>
      ${footer}`;
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (err) { /* ниже резервный способ */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (err) { return false; }
  }
  function copyShop() {
    if (!state.plan) return;
    const d = derive();
    const lines = [`Список покупок — «Стол на неделю»`, `Корзина: ${money(d.shop.receipt)}${d.hasBudget ? ` из ${money(d.budget)}` : ''}`, `Цены: ${PRICE_TABLE.title}, ${PRICE_TABLE.date}`, ''];
    const grouped = new Map();
    for (const r of d.shop.rows) { if (r.packs <= 0) continue; if (!grouped.has(r.cat)) grouped.set(r.cat, []); grouped.get(r.cat).push(r); }
    for (const cat of [...CAT_ORDER, ...[...grouped.keys()].filter(c => !CAT_ORDER.includes(c))]) {
      if (!grouped.has(cat)) continue;
      lines.push(cat.toUpperCase());
      for (const r of grouped.get(cat)) lines.push(`${state.checks[r.pid] ? '[x]' : '[ ]'} ${r.name} — ${r.packs} × ${r.packLabel}${r.stock > 0.001 ? ` (дома ${fmtQty(r.stock)} ${UNIT[r.unit] || ''})` : ''} — ${money(r.sum)}`);
      lines.push('');
    }
    lines.push(`Итого на кассе: ${money(d.shop.receipt)}`);
    copyText(lines.join('\n')).then(ok => toast(ok ? 'Список покупок скопирован — можно вставить в заметки или мессенджер.' : 'Не удалось скопировать автоматически. Выделите список вручную.'));
  }

  function diffPlans(oldPlan, newPlan) {
    const out = [];
    for (let i = 0; i < 7; i++) if (oldPlan.breakfasts[i] !== newPlan.breakfasts[i]) {
      const a = Planner.R[oldPlan.breakfasts[i]], b = Planner.R[newPlan.breakfasts[i]];
      if (a && b) out.push(`${DAY_SHORT[i]} завтрак: ${a.name} → ${b.name}`);
    }
    for (const meal of ['s', 'u']) {
      const key = meal === 's' ? 'lunches' : 'dinners';
      const max = Math.max(oldPlan[key].length, newPlan[key].length);
      for (let i = 0; i < max; i++) {
        const a = oldPlan[key][i], b = newPlan[key][i];
        if (a && b && a.recipe !== b.recipe) out.push(`${MEAL_LABEL[meal]}: ${Planner.R[a.recipe].name} → ${Planner.R[b.recipe].name}`);
      }
    }
    return out;
  }
  function trimBudget() {
    if (!state.plan) return;
    const beforeShop = Planner.calcShopping(state, state.plan);
    const before = beforeShop.receipt;
    const oldPlan = Planner.clonePlan(state.plan);
    const opt = Planner.optimizeBudget(state, state.plan);
    const after = Planner.calcShopping(state, opt).receipt;
    const budget = +state.budget || 0;
    if (after < before - 0.5) {
      state.plan = opt; state.quickNote = null; pruneChecks(); saveState();
      if (ui.recipe) ui.recipe = null;
      renderDerived(); closeRecipeModal(); // closeRecipeModal безопасно, если окно не открыто
      const diff = diffPlans(oldPlan, opt);
      const lowered = before - after;
      if (budget > 0 && after > budget + 0.5) toast(`Удалось снизить корзину на ${money(lowered)}, но лимит превышен ещё на ${money(after - budget)}. Попробуйте изменить настройки или заменить блюда вручную.`);
      else toast(`Корзина снижена на ${money(lowered)} — теперь ${money(after)}${budget > 0 ? ` при лимите ${money(budget)}` : ''}.${diff.length ? ` Замены: ${diff.slice(0, 2).join('; ')}${diff.length > 2 ? ' и ещё ' + (diff.length - 2) : ''}.` : ''}`);
    } else {
      toast('Без нарушения ограничений, времени и закреплённых блюд удешевить меню не удалось. Замените блюда вручную.');
    }
  }

  function carryLeftover() {
    if (!state.plan) return;
    const shop = Planner.calcShopping(state, state.plan);
    if (shop.leftoverValue <= 0.5) { toast('Остатков после покупок нет — переносить нечего.'); return; }
    if (!window.confirm('Перенести остатки упаковок в кладовую и собрать меню на следующую неделю?\n\nОтметки покупок и чеки этой недели сбросятся, накопления по цели сохранятся.')) return;
    const oldPantry = state.pantry || {};
    const nextPantry = {};
    for (const [pid, q] of Object.entries(oldPantry)) {
      const row = shop.rows.find(r => r.pid === pid);
      const used = row ? Math.min(+q || 0, row.need) : 0;
      const rem = Math.max(0, (+q || 0) - used) + (row && row.packs > 0 ? row.leftover : 0);
      if (rem > 0.05) nextPantry[pid] = round2(rem);
    }
    for (const row of shop.rows) {
      if (Object.prototype.hasOwnProperty.call(oldPantry, row.pid)) continue;
      if (row.packs > 0 && row.leftover > 0.05) nextPantry[row.pid] = round2(row.leftover);
    }
    state.pantry = nextPantry;
    state.checks = {};
    state.actual = { receipts: '', extra: '' };
    state.quickNote = null;
    ui.pendingDeposit = null;
    state.tab = 'shop';
    const result = regenerate(false);
    if (!result) { toast('Не удалось пересобрать меню. Попробуйте ещё раз.'); return; }
    const n = Object.keys(nextPantry).length;
    toast(`Остатки перенесены в кладовую (${n} ${plural(n, 'позиция', 'позиции', 'позиций')}). Меню на следующую неделю уже собрано.`);
  }

  // ── Заготовки ───────────────────────────────────────────────
  function cookHtml(d) {
    const plan = d.plan, sessions = d.sessionsInfo.sessions, info = d.sessionsInfo;
    const ov = info.overflow;
    const intro = `<div class="cook-intro">
      <span><b>${plural(sessions.length, 'заготовка', 'заготовки', 'заготовок')}</b> · у плиты ${Math.round(info.totalMin)} мин за неделю${ov.total > 0.5 ? ` · <span style="color:var(--red);font-weight:700">перебор лимита ${Math.round(ov.total)} мин</span>` : ' · в лимиты укладываемся'}</span>
      <span>${d.upcoming ? `Ближайшая: <b>${esc(prepWhen(d.upcoming.s.cookDay))}</b>, ${d.upcoming.s.active} мин` : 'Заготовок нет'}</span>
    </div>`;

    const cards = sessions.map(s => {
      const over = s.active - s.limit;
      const isEve = s.cookDay < 0;
      const dateB = isEve ? 'Вс' : DAY_SHORT[s.cookDay];
      const dateSpan = isEve ? 'накануне' : `${d.dates[s.cookDay].getDate()} ${MONTH_SHORT[d.dates[s.cookDay].getMonth()]}`;
      const title = isEve ? 'Воскресенье, накануне недели' : `${DAY_FULL[s.cookDay]}, ${dayDateLabel(s.cookDay)}${s.cookDay === d.today ? ' · сегодня' : ''}`;
      const items = s.items.map(it => {
        const r = Planner.R[it.recipeId];
        const batchPortions = d.eff[it.meal] * it.days.length;
        const daysTxt = weekDayList(it.days);
        let storage;
        if (it.freeze) {
          const later = it.days.slice(r.keep).map(x => DAY_SHORT[x]).join(', ');
          storage = `в холодильнике до ${r.keep} ${plural(r.keep, 'дня', 'дней', 'дней')}, на ${later} — сразу заморозить порциями`;
        } else if (it.days.length > 1) storage = `хранить в холодильнике до ${r.keep} ${plural(r.keep, 'дня', 'дней', 'дней')}`;
        else storage = `хранить в холодильнике до ${r.keep} ${plural(r.keep, 'дня', 'дней', 'дней')}, лучше подать в день готовки`;
        return `<button class="cd-item ${it.meal === 'z' ? 'is-breakfast' : ''}" type="button" data-action="cook" data-meal="${it.meal}" data-day="${it.days[0]}" data-recipe="${esc(r.id)}">
          <div>
            <span class="cd-name">${MEAL_LABEL[it.meal]} · ${esc(r.name)}<small>Готовим на ${it.days.length} ${plural(it.days.length, 'день', 'дня', 'дней')} (${daysTxt}) · ${fmtQty(batchPortions)} порц. · ${esc(storage)}</small></span>
          </div>
          <div class="cd-item-meta">
            <span>${r.active} мин у плиты</span>
            <span>${(r.equip.includes('oven') || r.equip.includes('aero')) ? 'с запеканием' : 'всего'} ${r.total} мин</span>
            ${it.freeze ? '<span style="background:var(--butter-soft);border-color:#eedca8">есть заморозка</span>' : ''}
          </div>
        </button>`;
      }).join('');
      return `<div class="cook-day">
        <div class="cd-date ${over > 0.5 ? 'is-over' : ''}">
          <b>${dateB}</b><span>${dateSpan}</span><small>${s.active} мин${over > 0.5 ? ` · +${over}` : ''}</small>
        </div>
        <div class="cd-body">
          <div class="cd-head"><b>${esc(title)}</b><span>${s.items.length} ${plural(s.items.length, 'блюдо', 'блюда', 'блюд')} · лимит ${s.limit} мин${over > 0.5 ? ` · <span style="color:var(--red)">перебор +${over} мин</span>` : ''}</span></div>
          ${items}
        </div>
      </div>`;
    }).join('');

    const breakfasts = `<div class="breakfast-plan">
      <div class="ideas-head" style="margin-top:0"><h4>Завтраки по дням</h4><span>их время уже входит в нагрузку дня</span></div>
      <div class="breakfast-row">${plan.breakfasts.map((id, i) => {
        if (!id) return `<div class="bf-item is-empty"><small>${DAY_SHORT[i]}${i === d.today ? ' · сегодня' : ''}</small><b>не запланирован</b><span>—</span></div>`;
        const r = Planner.R[id];
        return `<button class="bf-item" type="button" data-action="cook" data-meal="z" data-day="${i}" data-recipe="${esc(r.id)}"><small>${DAY_SHORT[i]}${i === d.today ? ' · сегодня' : ''}</small><b>${esc(r.name)}</b><span>${r.active} мин</span></button>`;
      }).join('')}</div>
    </div>`;

    const hint = ov.total > 0.5
      ? `<div class="cook-hint is-warning"><span><b>Внимание:</b> нагрузка выше лимита в ${ov.days.map(x => `${DAY_SHORT[(x.cookDay + 7) % 7]}${x.cookDay < 0 ? ' (накануне)' : ''} +${Math.round(x.over)} мин`).join(', ')}. Можно увеличить лимит в настройках или заменить блюдо в «Сегодня».</span><button class="btn btn-outline btn-sm" type="button" data-action="settings">Настройки</button></div>`
      : `<div class="cook-hint"><span><b>Заготовка считается один раз:</b> время в карточке — на всю партию, а не на каждый день. Приготовили — и в следующие дни только разогреваете.</span><button class="btn btn-outline btn-sm" type="button" data-action="tab" data-tab="shop">Что купить →</button></div>`;

    return `${intro}${cards ? `<div class="cook-list">${cards}</div>` : '<div class="empty-panel">Основных заготовок нет: в меню только завтраки или приёмы пищи не запланированы.</div>'}${breakfasts}${hint}`;
  }

  // ── Экономия ────────────────────────────────────────────────
  function actualResultHtml(d) {
    const a = d.actual;
    if (!a.entered) {
      const f = d.savingForecast;
      const forecastText = f == null
        ? 'экономию сравним после указания привычных трат.'
        : f >= -0.5
          ? `экономия относительно привычных трат составит ${money(Math.max(0, f))}.`
          : `перерасход относительно привычных трат составит ${money(-f)}.`;
      return `<b>Прогноз:</b> если чеки окажутся около ${money(d.shop.receipt)}, ${forecastText} Введите фактические суммы, чтобы заменить прогноз.`;
    }
    const parts = [];
    parts.push(`<b>Факт:</b> чеки ${money(a.receipts)}${a.extra > 0.5 ? ` + доставка и еда вне дома ${money(a.extra)}` : ''} = <b>${money(a.total)}</b>.`);
    if (d.hasBudget && d.actualRem != null) {
      parts.push(d.actualRem >= -0.5
        ? `Лимит ${money(d.budget)} соблюдён, запас ${money(Math.max(0, d.actualRem))}.`
        : `<span class="is-neg">Лимит ${money(d.budget)} превышен на ${money(-d.actualRem)}.</span>`);
    }
    if (d.actualSaving != null) {
      parts.push(d.actualSaving >= -0.5
        ? `<span class="is-pos">Относительно привычных ${money(d.usual)} сэкономлено ${money(Math.max(0, d.actualSaving))}.</span>`
        : `<span class="is-neg">Относительно привычных ${money(d.usual)} перерасход ${money(-d.actualSaving)}.</span>`);
      if (d.savingForecast != null) {
        const diff = d.actualSaving - d.savingForecast;
        const vs = Math.abs(diff) < 0.5 ? 'Совпадает с прогнозом.' : diff > 0 ? `Факт лучше прогноза на ${money(diff)}.` : `Факт хуже прогноза на ${money(-diff)}.`;
        parts.push(`<br>${vs}`);
      }
    }
    return parts.join(' ');
  }

  function goalCardHtml(d) {
    const g = state.goal;
    const price = Math.max(0, +g.price || 0);
    const deposited = Math.max(0, +g.deposited || 0);
    const remaining = Math.max(0, price - deposited);
    const pct = price > 0 ? clamp(deposited / price * 100, 0, 100) : 0;
    const weeksPlan = weeksFor(remaining, d.hasUsual ? d.savingForecast : null);
    const weeksActual = d.actualSaving != null ? weeksFor(remaining, d.actualSaving) : null;
    const forecastPossible = d.hasUsual && d.savingForecast > 0;
    const actualPossible = d.actualSaving != null && d.actualSaving > 0;
    let depositHtml;
    if (price <= 0) {
      depositHtml = `<div class="goal-deposit"><small>Укажите цену цели — и мы посчитаем срок и покажем, сколько уже отложено.</small></div>`;
    } else if (remaining <= 0.5) {
      depositHtml = `<div class="goal-deposit"><small>🎉 Цель накоплена: подтверждено ${money(deposited)} из ${money(price)}. Можно тратить с чистой совестью!</small><button class="btn btn-outline btn-sm" type="button" data-action="reset-goal-progress">Сбросить прогресс</button></div>`;
    } else if (ui.pendingDeposit) {
      depositHtml = `<div class="goal-deposit goal-confirm">
        <div><b>Подтвердить отчисление ${money(ui.pendingDeposit)}?</b><small>Нажмите «Подтвердить», только если деньги действительно отложены на цель. До подтверждения сумма в накоплениях не учитывается.</small></div>
        <div class="goal-confirm-btns"><button class="btn btn-accent btn-sm" type="button" data-action="confirm-deposit">Подтвердить</button><button class="btn btn-outline btn-sm" type="button" data-action="cancel-deposit">Отмена</button></div>
      </div>`;
    } else {
      depositHtml = `<div class="goal-deposit">
        <label class="goal-deposit-input"><span class="sr-only">Сумма отчисления</span><input id="goalDepositInput" type="number" inputmode="decimal" min="1" step="100" max="${Math.floor(remaining)}" placeholder="Сумма, ₽" value="${esc(ui.depositDraft || '')}" aria-label="Сумма отчисления на цель"></label>
        <button class="btn btn-accent" type="button" data-action="deposit">Отложить</button>
        <small>В накопления попадают только подтверждённые отчисления. Уже подтверждено ${money(deposited)}.</small>
      </div>`;
    }
    const sourceLine = `Цена: ${esc(g.source || 'Ваша цена')}${g.date && g.date !== '—' ? ` · ${esc(g.date)}` : ''}${g.priceCustom ? ' · изменена вручную' : ''}`;
    return `<section class="goal-card" aria-label="Цель накоплений">
      <div class="goal-top">
        <div class="goal-icon" aria-hidden="true">${esc(g.icon || '🎯')}</div>
        <div><small>${g.custom ? 'Ваша цель' : 'Цель накоплений'} · ${esc(GOAL_GROUPS[g.group] ? GOAL_GROUPS[g.group].label : 'Цель')}</small><b>${esc(g.title || 'Цель не выбрана')}</b></div>
      </div>
      <div class="goal-price">
        <strong>${price > 0 ? money(price) : 'цена не указана'}</strong>
        <span>${price > 0 ? `осталось накопить ${money(remaining)}` : 'впишите цену справа'}</span>
        <label class="goal-price-edit" title="Своя цена цели — пересчитает срок"><input id="goalPriceInput" type="number" inputmode="decimal" min="0" step="100" value="${price || ''}" placeholder="0" data-goal-price aria-label="Цена цели, ₽"><span>₽</span></label>
      </div>
      <div class="goal-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><i style="width:${pct.toFixed(1)}%"></i></div>
      <div class="goal-meta">
        <span>Накоплено (подтверждено): <b>${money(deposited)}</b></span>
        <span>${price > 0 ? `${Math.round(pct)}%` : ''}</span>
      </div>
      <div class="goal-meta">
        <span>По плану: <b>${!d.hasUsual ? 'укажите привычные траты' : forecastPossible ? (weeksPlan === 0 ? 'цель накоплена' : weeksText(weeksPlan)) : 'срок не рассчитывается'}</b></span>
        ${d.actualSaving != null ? `<span>По факту: <b>${actualPossible ? (weeksActual === 0 ? 'цель накоплена' : weeksText(weeksActual)) : 'срок не рассчитывается'}</b></span>` : ''}
      </div>
      ${depositHtml}
      <div class="goal-source">${sourceLine}</div>
    </section>`;
  }

  function ideaCardHtml(p, d) {
    const current = state.goal && state.goal.id === p.id && !state.goal.priceCustom;
    const weeks = weeksFor(p.price, d.hasUsual ? d.savingForecast : null);
    const wHtml = weeks == null || weeks === 0
      ? `<b>—</b><small>${weeks === 0 ? 'уже накоплено' : 'нужна экономия'}</small>`
      : `<b>${weeks} нед.</b><small>по плану</small>`;
    return `<button class="idea-card ${current ? 'is-current' : ''}" type="button" data-action="pick-goal" data-goal-id="${p.id}" aria-pressed="${current}">
      <span class="idea-icon" aria-hidden="true">${p.icon}</span>
      <span class="idea-body"><b>${esc(p.title)}</b><small>${esc(p.desc)} · ${esc(p.source)} · ${esc(p.date)}</small></span>
      <span class="idea-weeks ${weeks == null ? 'is-free' : ''}">${wHtml}</span>
    </button>`;
  }

  function moneyHtml(d) {
    const hasUsual = d.hasUsual;
    const saving = d.savingForecast;
    const bigText = !hasUsual ? '—' : `${saving < -0.5 ? '−' : ''}${money(Math.abs(saving || 0))}`;
    const bigBad = hasUsual && saving < -0.5;
    const caption = !hasUsual
      ? 'Укажите привычные траты за неделю в настройках — сравним одинаковый набор приёмов пищи.'
      : saving < -0.5
        ? `Перерасход относительно привычных ${money(d.usual)} за неделю.`
        : `Прогноз экономии относительно привычных ${money(d.usual)} за неделю.`;
    const remRow = !d.hasBudget ? '<span>—</span>' : d.rem < -0.5 ? `<b class="is-neg">перерасход ${money(-d.rem)}</b>` : `<b>${money(Math.max(0, d.rem))}</b>`;
    const savingRow = !hasUsual ? '<span>—</span>' : `<b>${signedMoney(saving)}</b>`;
    const actual = d.actual;
    const left = `<div class="money-card">
      <h3 class="mc-title">Экономия за неделю</h3>
      <p class="mc-sub">Сравниваем одинаковый набор приёмов пищи: что вы обычно тратите и что выходит по плану. Все суммы — ориентир, пока не введены чеки.</p>
      <div class="saving-big ${bigBad ? 'is-bad' : ''}">${bigText}<small>${hasUsual ? (saving < -0.5 ? 'перерасход' : 'экономия') : ''}</small></div>
      <div class="saving-caption">${caption}</div>
      <div class="saving-rows">
        <div class="saving-row"><span>Обычно за неделю</span><b>${hasUsual ? money(d.usual) : 'не указано'}</b></div>
        <div class="saving-row"><span>Корзина по плану</span><b>${money(d.shop.receipt)}</b></div>
        <div class="saving-row"><span>Лимит недели</span><b>${d.hasBudget ? money(d.budget) : 'не задан'}</b></div>
        <div class="saving-row ${d.hasBudget ? (d.rem < -0.5 ? 'is-minus' : d.rem > 0.5 ? 'is-plus' : '') : ''}"><span>Запас до лимита</span>${remRow}</div>
        <div class="saving-row ${hasUsual ? (saving < -0.5 ? 'is-minus' : saving > 0.5 ? 'is-plus' : '') : ''}"><span>Прогноз экономии</span>${savingRow}</div>
      </div>
      <div class="actual-box">
        <h4>Сверка с чеками <span class="pill ${actual.entered ? 'pill-ok' : 'pill-soft'}" id="actualPill">${actual.entered ? 'факт' : 'прогноз'}</span></h4>
        <p class="mc-sub">Введите сумму чеков за неделю — покажем фактические расходы и экономию. Доставка и еда вне дома учитываются, если входили в привычные траты.</p>
        <div class="actual-grid">
          <label class="field" for="actualReceipts">Чеки из магазина, ₽ <small>сумма на кассе</small>
            <input id="actualReceipts" type="text" inputmode="decimal" autocomplete="off" placeholder="${Math.round(d.shop.receipt)}" value="${esc(state.actual.receipts)}" data-actual="receipts">
          </label>
          <label class="field" for="actualExtra">Доставка и еда вне дома, ₽ <small>если были</small>
            <input id="actualExtra" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(state.actual.extra)}" data-actual="extra">
          </label>
        </div>
        <div class="actual-result" id="actualResult" aria-live="polite">${actualResultHtml(d)}</div>
        <div class="actual-actions">
          <button class="btn btn-ghost btn-sm" type="button" id="clearActualBtn" data-action="clear-actual" ${actual.entered ? '' : 'hidden'}>Сбросить факт</button>
          <span class="note" id="actualModeNote" style="font-size:12px;color:var(--muted);margin-left:auto">${actual.entered ? 'Показан факт. Цель ниже считается по факту.' : 'Пока показан прогноз по плану.'}</span>
        </div>
      </div>
    </div>`;

    const activeGroup = GOAL_GROUPS[state.goalGroup] ? state.goalGroup : 'family';
    const customCurrent = state.goal && state.goal.custom;
    const presets = GOAL_PRESETS.filter(p => p.group === activeGroup);
    const customForm = activeGroup === 'personal' ? `<div class="custom-goal">
      <div class="idea-body"><b>Своя цель</b><small>Название и цену придумываете вы; источник — «Ваша цена», дата не нужна.</small></div>
      <div class="custom-goal-row">
        <label class="field" for="customGoalTitle">Название<input id="customGoalTitle" type="text" maxlength="60" placeholder="Например, велосипед" value="${customCurrent ? esc(state.goal.title) : ''}"></label>
        <label class="field" for="customGoalPrice">Цена, ₽<input id="customGoalPrice" type="number" inputmode="decimal" min="1" step="100" placeholder="3000" value="${customCurrent && state.goal.price > 0 ? state.goal.price : ''}"></label>
      </div>
      <button class="btn btn-outline btn-sm" type="button" data-action="save-custom-goal">Поставить цель</button>
    </div>` : '';
    const right = `<div>
      <div id="goalCardWrap">${goalCardHtml(d)}</div>
      <div class="goal-picker">
        <div class="ideas-head"><h4>На что ещё отложить</h4><span>срок — если каждую неделю откладывать экономию по плану</span></div>
        <div class="segmented" role="tablist" aria-label="Категории целей">
          ${Object.entries(GOAL_GROUPS).map(([gid, g]) => `<button type="button" role="tab" aria-selected="${gid === activeGroup}" class="${gid === activeGroup ? 'is-on' : ''}" data-action="goal-group" data-group="${gid}">${esc(g.label)}</button>`).join('')}
        </div>
        <div class="idea-list" style="margin-top:10px">
          ${presets.map(p => ideaCardHtml(p, d)).join('')}
          ${customForm}
        </div>
      </div>
    </div>`;

    return `<div class="money-grid">${left}${right}</div>
      <p class="money-foot-note">Срок до цели = остаток до цели, делённый на положительную недельную экономию, с округлением вверх. Если экономия нулевая или отрицательная, срок не рассчитывается. Суммы и цены целей — ориентиры, а не оферта.</p>`;
  }

  // ── модальное окно рецепта и замены ────────────────────────
  function syncBodyLock() {
    const recipeOpen = $('#recipeModal') && $('#recipeModal').classList.contains('is-open');
    const settingsOpen = $('#settingsModal') && $('#settingsModal').classList.contains('is-open');
    document.body.classList.toggle('modal-open', !!(recipeOpen || settingsOpen));
  }
  function closeRecipeModal() {
    const m = $('#recipeModal'); if (!m) return;
    m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true');
    ui.recipe = null; syncBodyLock();
  }
  function openRecipe(meal, day, recipeId, mode = 'recipe') {
    if (!state.plan) return;
    if (mode === 'recipe') {
      const item = Planner.getDayMeals(state, state.plan, day)[meal];
      if (!item && !Planner.R[recipeId]) return;
      ui.recipe = { mode: 'recipe', meal, day, recipeId: item ? item.recipeId : recipeId };
    } else {
      if (!Planner.getDayMeals(state, state.plan, day)[meal]) return;
      ui.recipe = { mode: 'swap', meal, day };
    }
    renderRecipeModal();
    const m = $('#recipeModal'); m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false'); syncBodyLock();
    const close = m.querySelector('[data-action="close-recipe"]'); if (close) close.focus({ preventScroll: true });
  }
  function renderRecipeModal() {
    const card = $('#recipeCard'); if (!card || !ui.recipe) return;
    const stick = card.scrollTop;
    card.innerHTML = ui.recipe.mode === 'swap' ? swapHtml(ui.recipe) : recipeHtml(ui.recipe);
    card.scrollTop = 0;
    return stick;
  }

  function recipeHtml(ctx) {
    const { meal, day } = ctx;
    const meals = Planner.getDayMeals(state, state.plan, day);
    const item = meals[meal];
    const r = item ? item.recipe : Planner.R[ctx.recipeId];
    if (!r) return `<div class="recipe-body"><div class="empty-panel">Рецепт не найден.</div><div class="recipe-actions"><span class="spacer"></span><button class="btn btn-outline" type="button" data-action="close-recipe">Закрыть</button></div></div>`;
    const plan = state.plan;
    const factor = plan.factor || 1;
    const per = recipeKbju(r).map(v => Math.round(v * factor));
    const dayPortions = Planner.basePortions(state, meal) * factor;
    const g = item && item.group;
    const batchDays = g ? g.days.length : 1;
    const totalPortions = Math.max(0.01, dayPortions * batchDays);
    const baked = r.equip.includes('oven') || r.equip.includes('aero');
    const pinned = (state.pinned[meal] || []).includes(r.id);
    const disliked = Planner.whoDislikes(state, r, meal);
    const dislikedPids = new Set(disliked.map(x => x.product ? Object.keys(r.ingredients).find(pid => PRODUCTS[pid] === x.product) : null).filter(Boolean));
    const hero = r.photo
      ? `<img src="${esc(r.photo)}" alt="${esc(r.name)}">`
      : `<div class="dish-art" aria-hidden="true">${dishEmoji(r, meal)}</div>`;
    const statusBadge = item ? `<span class="badge ${statusLabelCls(item)}">${esc(item.status.label)}</span>` : '';
    const ingredientRows = Object.entries(r.ingredients).map(([pid, q]) => {
      const p = PRODUCTS[pid]; if (!p) return '';
      const amount = q * totalPortions;
      const mark = dislikedPids.has(pid) ? ' <small>· подать отдельно</small>' : '';
      return `<tr><td>${esc(p.name)}${mark}</td><td>${fmtQty(amount)} ${UNIT[p.unit] || ''}</td></tr>`;
    }).join('');
    let batchNote = '';
    if (g && batchDays > 1) {
      const daysTxt = g.days.map(x => `${DAY_SHORT[x]}${x === day ? ' (сегодня)' : ''}`).join(', ');
      let storage = '';
      if (item.freeze) {
        const later = g.days.slice(r.keep).map(x => DAY_SHORT[x]).join(', ');
        storage = ` В холодильнике — до ${r.keep} ${plural(r.keep, 'дня', 'дней', 'дней')}, на ${later} сразу заморозьте порциями.`;
      } else storage = ` Хранить в холодильнике до ${r.keep} ${plural(r.keep, 'дня', 'дней', 'дней')}.`;
      batchNote = `<div class="recipe-note is-batch"><span class="rn-ic" aria-hidden="true">🥘</span><div><b>Общая заготовка на ${batchDays} ${plural(batchDays, 'день', 'дня', 'дней')}.</b> Готовим ${g.cookDay < 0 ? 'в воскресенье, накануне' : DAY_PREP[g.cookDay]} сразу на ${daysTxt}. В граммовках ниже — продукты на всю партию: ${batchDays} ${plural(batchDays, 'день', 'дня', 'дней')} × ${fmtQty(dayPortions)} порц. = ${fmtQty(totalPortions)} порц. Время у плиты (${r.active} мин) считается один раз.${storage}</div></div>`;
    }
    const dislikeNote = disliked.length ? `<div class="recipe-note is-soft"><span class="rn-ic" aria-hidden="true">🍽️</span><div><b>Подайте отдельно.</b> ${esc(dislikeText(disliked))} В общих граммовках продукт учтён; если он не нравится, отложите порцию до его добавления или замените в тарелке.</div></div>` : '';
    const sourceNote = r.tip ? `<div class="recipe-tip"><b>Совет:</b> ${esc(r.tip)}</div>` : '';
    return `<div class="recipe-hero">
        ${hero}
        <span class="recipe-photo-cap">${MEAL_LABEL[meal]} · ${DAY_SHORT[day]}, ${dayDateLabel(day, true)}</span>
        <button class="icon-btn modal-close" type="button" data-action="close-recipe" aria-label="Закрыть рецепт">✕</button>
      </div>
      <div class="recipe-body">
        <div class="recipe-badges">${statusBadge}${g && batchDays > 1 ? `<span class="badge b-frz">заготовка на ${batchDays} ${plural(batchDays, 'день', 'дня', 'дней')}</span>` : ''}${item && item.cookDay === day ? '<span class="badge b-cook">готовим сегодня</span>' : ''}${pinned ? '<span class="badge b-left">закреплено в меню</span>' : ''}</div>
        <h2 class="recipe-title" id="recipeTitle">${esc(r.name)}</h2>
        <div class="recipe-chips">
          <span>У плиты: <b>${r.active} мин</b></span>
          <span>${baked ? 'С запеканием' : 'Всего'}: <b>${r.total} мин</b></span>
          <span>В холодильнике: <b>до ${r.keep} ${plural(r.keep, 'дня', 'дней', 'дней')}</b></span>
          <span>Порций: <b>${fmtQty(totalPortions)}</b></span>
        </div>
        <div class="recipe-chips" aria-label="КБЖУ на взрослую порцию">
          <span>На взрослую порцию:</span>
          <span><b>${per[0]}</b> ккал</span><span>Б <b>${per[1]} г</b></span><span>Ж <b>${per[2]} г</b></span><span>У <b>${per[3]} г</b></span>
        </div>
        ${batchNote}${dislikeNote}
        <h4 class="recipe-sec-title">Ингредиенты <small>${batchDays > 1 ? `на заготовку · ${batchDays} дн. · ` : ''}${fmtQty(totalPortions)} ${plural(totalPortions, 'порция', 'порции', 'порций')}</small></h4>
        <table class="ing-table"><tbody>${ingredientRows}</tbody></table>
        <h4 class="recipe-sec-title">Как готовить</h4>
        <ol class="steps-list">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        ${sourceNote}
        <div class="recipe-actions">
          <button class="btn btn-pin ${pinned ? 'is-on' : ''}" type="button" data-action="pin" data-meal="${meal}" data-recipe="${esc(r.id)}" aria-pressed="${pinned}">${pinned ? 'Убрать из закреплённых' : 'Оставить в меню'}</button>
          <button class="btn btn-outline" type="button" data-action="swap" data-meal="${meal}" data-day="${day}">Заменить блюдо</button>
          <span class="spacer"></span>
          <button class="btn btn-primary" type="button" data-action="close-recipe">Готово</button>
        </div>
      </div>`;
  }

  function swapHtml(ctx) {
    const { meal, day } = ctx;
    const meals = Planner.getDayMeals(state, state.plan, day);
    const item = meals[meal];
    if (!item) return `<div class="recipe-body"><div class="empty-panel">Блюдо не найдено.</div><div class="recipe-actions"><span class="spacer"></span><button class="btn btn-outline" type="button" data-action="close-recipe">Закрыть</button></div></div>`;
    const current = item.recipe;
    const g = item.group;
    const alts = Planner.alternatives(state, state.plan, meal, day);
    const daysTxt = g && g.days.length > 1 ? `Сейчас это общая заготовка на ${g.days.length} ${plural(g.days.length, 'день', 'дня', 'дней')} (${weekDayList(g.days)}). Замена изменит все эти дни.` : 'Замена изменит только выбранный приём пищи.';
    const cards = alts.map(a => {
      const r = a.recipe;
      const delta = Math.round(a.receiptDelta);
      const deltaCls = delta < 0 ? 'is-lower' : delta > 0 ? 'is-higher' : '';
      const deltaText = Math.abs(delta) < 1 ? 'та же цена' : delta < 0 ? `−${money(-delta)}` : `+${money(delta)}`;
      const notes = [];
      notes.push(`<span>${r.active} мин у плиты · всего ${r.total} мин</span>`);
      if (a.usedElsewhere) notes.push('<span class="sw-warn">уже есть в меню на этой неделе</span>');
      if (a.overflow > 0.5) notes.push(`<span class="sw-warn">перебор времени +${Math.round(a.overflow)} мин</span>`);
      else notes.push('<span class="sw-good">в лимит времени вписывается</span>');
      if (a.disliked > 0) notes.push(`<span class="sw-warn">не любит: ${a.disliked} — подать отдельно</span>`);
      if (a.liked > 0) notes.push(`<span class="sw-good">любимое блюдо: ${a.liked}</span>`);
      return `<button class="swap-item" type="button" data-action="apply-swap" data-meal="${meal}" data-day="${day}" data-recipe="${esc(r.id)}">
        <span class="sw-art" aria-hidden="true">${r.photo ? `<img src="${esc(r.photo)}" alt="">` : dishEmoji(r, meal)}</span>
        <span class="swap-body"><b>${esc(r.name)}</b><small>${notes.join('')}</small></span>
        <span class="swap-right"><span class="swap-delta ${deltaCls}">${deltaText}</span><span class="swap-go">Выбрать</span></span>
      </button>`;
    }).join('');
    return `<div class="recipe-body">
      <div class="swap-head">
        <button class="icon-btn" type="button" data-action="swap-back" aria-label="Назад к рецепту">←</button>
        <h3>Заменить ${MEAL_LOWER[meal]}: ${esc(current.name)}</h3>
      </div>
      <p class="swap-hint">${daysTxt} Показываем блюда без строгих исключений и с учётом техники. Цена — разница к текущей корзине за неделю. Замены не возвращают запрещённые продукты; закреплённые блюда остаются в меню.</p>
      ${alts.length ? `<div class="swap-list">${cards}</div>` : '<div class="swap-empty">Под ваши ограничения, технику и лимит времени нет других подходящих блюд для этого приёма пищи. Измените настройки или ослабьте ограничения.</div>'}
      <div class="recipe-actions"><span class="spacer"></span><button class="btn btn-outline" type="button" data-action="close-recipe">Отмена</button></div>
    </div>`;
  }

  function togglePin(meal, recipeId) {
    const r = Planner.R[recipeId]; if (!r || r.meal !== meal) return;
    if (!Planner.recipeAllowed(state, r)) { toast('Это блюдо не подходит под строгие исключения или технику — закрепить его нельзя.'); return; }
    const arr = state.pinned[meal] || (state.pinned[meal] = []);
    const idx = arr.indexOf(recipeId);
    if (idx >= 0) { arr.splice(idx, 1); toast('Блюдо убрано из закреплённых — при следующей пересборке может измениться.'); }
    else { arr.push(recipeId); toast('Блюдо закреплено: оно останется в меню при пересборке. Купленные продукты и остальные настройки сохранятся.'); }
    saveState(); renderDerived(); if (ui.recipe) renderRecipeModal();
  }

  function applySwap(meal, day, newId) {
    if (!state.plan) return;
    const r = Planner.R[newId];
    if (!r || r.meal !== meal) { toast('Не удалось заменить блюдо: рецепт не найден.'); return; }
    if (!Planner.recipeAllowed(state, r)) { toast('Это блюдо не подходит под строгие исключения или технику.'); return; }
    const before = Planner.getDayMeals(state, state.plan, day)[meal];
    if (!before) { toast('В этот приём пищи пока нечего заменять.'); return; }
    if (meal !== 'z') {
      const size = before.group ? before.group.days.length : 1;
      if (!Planner.canKeep(state, r, size)) { toast('Это блюдо не подходит для заготовки на несколько дней без морозилки.'); return; }
    }
    const oldId = before.recipeId;
    const wasPinned = (state.pinned[meal] || []).includes(oldId);
    const np = Planner.replaceDish(state, state.plan, meal, day, newId);
    state.plan = np; state.quickNote = null;
    if (wasPinned) {
      const arr = state.pinned[meal] || (state.pinned[meal] = []);
      const i = arr.indexOf(oldId); if (i >= 0) arr.splice(i, 1);
      if (!arr.includes(newId)) arr.push(newId);
    }
    pruneChecks(); saveState();
    ui.recipe = { mode: 'recipe', meal, day, recipeId: newId };
    renderDerived(); renderRecipeModal();
    const d = derive();
    toast(`Блюдо заменено: ${r.name}. Корзина — ${money(d.shop.receipt)}${d.hasBudget ? (d.rem >= -0.5 ? ', в лимите' : `, перерасход ${money(-d.rem)}`) : ''}.`);
  }

  // ── настройки и анкета ──────────────────────────────────────
  function openSettings(mode) {
    const draft = mode === 'onboarding' ? makeNewState() : clone(state);
    draft.members = draft.members.map(m => ({ ...m, meals: { ...m.meals }, fav: [...m.fav], dislikes: [...m.dislikes], exclude: [...m.exclude] }));
    draft.equipment = [...(draft.equipment || [])];
    draft.pantry = { ...(draft.pantry || {}) };
    ui.settings = { mode, draft };
    ui.settingsError = null;
    ui.pendingDeposit = null;
    renderSettings();
    const m = $('#settingsModal'); m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false'); syncBodyLock();
    const body = $('#settingsBody'); if (body) body.scrollTop = 0;
    const first = $('#settingsBody input, #settingsBody button'); if (first) first.focus({ preventScroll: true });
  }
  function closeSettings() {
    if (!ui.settings || ui.settings.mode === 'onboarding') return;
    ui.settings = null; ui.settingsError = null;
    const m = $('#settingsModal'); m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true');
    syncBodyLock();
  }
  function renderSettings() {
    if (!ui.settings) return;
    const { mode, draft } = ui.settings;
    const head = $('#settingsHead'), body = $('#settingsBody'), foot = $('#settingsFoot');
    head.innerHTML = `<div><span class="eyebrow">${mode === 'onboarding' ? 'Знакомство' : 'Настройки'}</span><h3 id="settingsTitle">${mode === 'onboarding' ? 'Давайте познакомимся' : 'Настройки семьи и меню'}</h3><p>${mode === 'onboarding' ? 'Ответьте на несколько вопросов о семье, деньгах и времени — соберём меню на неделю, список покупок и план заготовок. Это займёт пару минут.' : 'Измените состав семьи, бюджет, время или технику — меню, покупки и заготовки пересчитаются. Закреплённые блюда останутся в меню.'}</p></div>${mode === 'settings' ? '<button class="icon-btn" type="button" data-action="close-settings" aria-label="Закрыть настройки">✕</button>' : ''}`;

    const err = ui.settingsError ? `<div class="settings-error" role="alert">${esc(ui.settingsError)}</div>` : '';
    body.innerHTML = `${err}${settingsBlockFamily(draft)}${settingsBlockMoney(draft)}${settingsBlockPantry(draft)}${mode === 'settings' ? settingsBlockData() : ''}`;
    foot.innerHTML = `<span class="foot-note">${mode === 'onboarding' ? 'Без регистрации · данные останутся в этом браузере' : 'Изменения применятся после сохранения'}</span>
      <div class="foot-btns">
        ${mode === 'onboarding' ? '<button class="btn btn-ghost btn-sm" type="button" data-action="demo">Пример на троих</button>' : '<button class="btn btn-ghost btn-sm" type="button" data-action="close-settings">Отмена</button>'}
        <button class="btn btn-primary" type="button" id="settingsSave" data-action="save-settings">${mode === 'onboarding' ? 'Собрать меню' : 'Сохранить и пересчитать'}</button>
      </div>`;
  }
  function rerenderSettingsKeepScroll(focusSel) {
    const body = $('#settingsBody'); const scroll = body ? body.scrollTop : 0;
    renderSettings();
    if (body) body.scrollTop = scroll;
    if (focusSel) { const el = $(focusSel); if (el) el.focus({ preventScroll: true }); }
  }
  function settingsBlockFamily(draft) {
    return `<section class="set-block" aria-labelledby="setFamilyTitle">
      <div class="set-head"><span class="step-num" aria-hidden="true">1</span><div><h4 id="setFamilyTitle">Семья за столом</h4><p>Карточка для каждого, кто ест дома. Галочки приёмов пищи решают, на кого считать порции: кто обедает вне дома — снимите «Обед», и порции уменьшатся только для обеда.</p></div></div>
      <div class="members">${draft.members.map((m, i) => memberCardHtml(draft, m, i)).join('')}</div>
      <button class="btn btn-outline btn-sm add-member" type="button" data-action="add-member">+ Добавить человека</button>
    </section>`;
  }
  function memberCardHtml(draft, m, idx) {
    const letter = (String(m.name || '').trim()[0] || '?').toUpperCase();
    const chipRow = (title, hint, list, key, cls) => `<div class="chip-group"><label>${title}<small>${hint}</small></label>${list.map(item => {
      const on = (m[key] || []).includes(item.id);
      return `<button type="button" class="chip ${on ? 'is-on' : ''} ${cls}" data-action="toggle-chip" data-list="${key}" data-val="${esc(item.id)}" data-mid="${esc(m.id)}" aria-pressed="${on}">${esc(item.label)}</button>`;
    }).join('')}</div>`;
    return `<article class="member-card" data-member="${esc(m.id)}">
      <div class="member-top">
        <span class="avatar" aria-hidden="true">${esc(letter)}</span>
        <input class="m-name" type="text" maxlength="30" value="${esc(m.name)}" placeholder="Имя" aria-label="Имя" autocomplete="off" data-mfield="name" data-mid="${esc(m.id)}">
        <select class="m-age" data-mfield="age" data-mid="${esc(m.id)}" aria-label="Возрастная группа">
          ${Object.entries(AGE_GROUPS).map(([k, g]) => `<option value="${k}" ${m.age === k ? 'selected' : ''}>${esc(g.label)}</option>`).join('')}
        </select>
        <button class="icon-btn" type="button" data-action="remove-member" data-mid="${esc(m.id)}" aria-label="Удалить ${esc(m.name || 'члена семьи')}" ${draft.members.length <= 1 ? 'disabled' : ''} style="width:32px;height:32px;font-size:14px">✕</button>
      </div>
      <div class="member-row">
        <div class="portion-ctl" role="group" aria-label="Размер порции">
          <button type="button" data-action="portion-minus" data-mid="${esc(m.id)}" aria-label="Уменьшить порцию">−</button>
          <b>${fmtQty(m.portion)} порц.</b>
          <button type="button" data-action="portion-plus" data-mid="${esc(m.id)}" aria-label="Увеличить порцию">+</button>
          <small>от взрослой</small>
        </div>
        <div class="meal-toggles" role="group" aria-label="Приёмы пищи">
          ${MEALS.map(k => `<label class="meal-toggle ${m.meals[k] ? 'is-on' : ''}"><input type="checkbox" data-mfield="meal" data-meal="${k}" data-mid="${esc(m.id)}" ${m.meals[k] ? 'checked' : ''}>${MEAL_LABEL[k]}</label>`).join('')}
        </div>
      </div>
      ${chipRow('Любит', 'выбираем чаще', FAVORITES, 'fav', '')}
      ${chipRow('Не любит', 'по возможности избегаем; в рецепте — «подать отдельно»', DISLIKES, 'dislikes', 'chip-warn')}
      ${chipRow('Строго исключить', 'продукт не попадёт в общие блюда', EXCLUSIONS, 'exclude', 'chip-excl')}
    </article>`;
  }
  function settingsBlockMoney(draft) {
    const eq = new Set(draft.equipment || []);
    const styleCard = (id, title, desc) => `<button type="button" class="style-card ${draft.cooking === id ? 'is-on' : ''}" data-action="set-cooking" data-cooking="${id}" aria-pressed="${draft.cooking === id}"><b>${title}</b><small>${desc}</small></button>`;
    return `<section class="set-block" aria-labelledby="setMoneyTitle">
      <div class="set-head"><span class="step-num" aria-hidden="true">2</span><div><h4 id="setMoneyTitle">Деньги и время</h4><p>Две суммы за одинаковый набор приёмов пищи и реальные лимиты активного времени. Техника на кухне определяет, какие блюда и заготовки возможны.</p></div></div>
      <div class="form-grid">
        <div class="form-field"><label for="setBudget">Бюджет на неделю, ₽</label><input id="setBudget" type="number" inputmode="decimal" min="0" step="100" value="${esc(draft.budget)}" data-sfield="budget" autocomplete="off"></div>
        <div class="form-field"><label for="setUsual">Обычно трачу за неделю, ₽ <small>тот же набор блюд</small></label><input id="setUsual" type="number" inputmode="decimal" min="0" step="100" value="${esc(draft.usual)}" data-sfield="usual" autocomplete="off"></div>
        <div class="form-field" style="grid-column:1/-1"><label>Режим подбора</label>
          <div class="segmented" role="group" aria-label="Режим подбора">
            <button type="button" class="${draft.mode === 'budget' ? 'is-on' : ''}" data-action="set-mode" data-mode="budget" aria-pressed="${draft.mode === 'budget'}">Уложиться в бюджет</button>
            <button type="button" class="${draft.mode === 'spend' ? 'is-on' : ''}" data-action="set-mode" data-mode="spend" aria-pressed="${draft.mode === 'spend'}">Потратить весь бюджет</button>
          </div>
          <p class="hint-text">${draft.mode === 'budget' ? 'Сначала выбираем блюда под лимит, затем — с меньшими трудозатратами и остатками.' : 'Подбираем меню ближе к бюджету: больше рыбы, мяса и разнообразия, пока позволяют деньги.'}</p>
        </div>
        <div class="form-field"><label for="setCalories">Калорийность на взрослого в день</label>
          <select id="setCalories" data-sfield="calorieTarget">${CAL_OPTIONS.map(o => `<option value="${o.v}" ${+draft.calorieTarget === o.v ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>
        </div>
        <div class="form-field"><label for="setWeekday">Активная готовка в будни <output id="wdOut">${draft.weekdayLimit} мин</output></label>
          <input id="setWeekday" type="range" min="20" max="60" step="5" value="${draft.weekdayLimit}" data-srange="weekdayLimit" data-out="wdOut"><p class="hint-text">На один день, пн–пт. Это время у плиты, а не ожидание запекания.</p>
        </div>
        <div class="form-field"><label for="setWeekend">Активная готовка в выходные <output id="weOut">${draft.weekendLimit} мин</output></label>
          <input id="setWeekend" type="range" min="30" max="120" step="10" value="${draft.weekendLimit}" data-srange="weekendLimit" data-out="weOut"><p class="hint-text">Сб, вс и воскресенье-накануне, если выбраны заготовки.</p>
        </div>
        <div class="form-field" style="grid-column:1/-1"><label>Как готовим</label>
          <div class="style-cards">
            ${styleCard('daily', 'Каждый день', 'Свежее каждый вечер; у плиты чаще, зато без заготовок.')}
            ${styleCard('every2', 'Раз в 2 дня', 'Готовим через день сразу на 2 дня — меньше хлопот в будни.')}
            ${styleCard('prep', 'Заготовки', 'Основная готовка накануне, в четверг и в воскресенье.')}
          </div>
        </div>
        <div class="form-field" style="grid-column:1/-1"><label>Что есть на кухне</label>
          <div class="equip-chips">
            <span class="equip-chip is-on is-locked">🔥 Плита · всегда</span>
            ${Object.entries(EQUIPMENT).filter(([k]) => k !== 'stove').map(([k, e]) => `<button type="button" class="equip-chip ${eq.has(k) ? 'is-on' : ''}" data-action="toggle-equip" data-equip="${k}" aria-pressed="${eq.has(k)}">${esc(e.label)}</button>`).join('')}
          </div>
          <p class="hint-text">${draft.cooking === 'prep' && !eq.has('freezer') ? 'Морозилка выключена: на 3 дня подряд останутся только блюда, которые спокойно стоят в холодильнике. С морозилкой выбор шире.' : 'Плита доступна всегда. Духовка, мультиварка и аэрогриль расширяют выбор блюд; морозилка позволяет хранить заготовки дольше.'}</p>
        </div>
      </div>
    </section>`;
  }
  function productOptionsHtml(draft) {
    return [...CAT_ORDER, ...Object.values(PRODUCTS).map(p => p.cat).filter((c, i, a) => !CAT_ORDER.includes(c) && a.indexOf(c) === i)].map(cat => {
      const items = Object.entries(PRODUCTS).filter(([, p]) => p.cat === cat);
      if (!items.length) return '';
      return `<optgroup label="${esc(cat)}">${items.map(([pid, p]) => `<option value="${esc(pid)}">${esc(p.name)} · ${esc(p.packLabel)}</option>`).join('')}</optgroup>`;
    }).join('');
  }
  function settingsBlockPantry(draft) {
    const entries = Object.entries(draft.pantry || {}).filter(([pid, q]) => PRODUCTS[pid] && +q > 0);
    const list = entries.length
      ? `<div class="pantry-list">${entries.map(([pid, q]) => `<span class="pantry-item">${esc(PRODUCTS[pid].name)} <input type="text" inputmode="decimal" value="${esc(fmtQty(q))}" data-pantry-pid="${esc(pid)}" aria-label="Запас: ${esc(PRODUCTS[pid].name)}"><small>${UNIT[PRODUCTS[pid].unit] || ''}</small><button type="button" data-action="remove-pantry" data-pid="${esc(pid)}" aria-label="Убрать запас ${esc(PRODUCTS[pid].name)}">✕</button></span>`).join('')}</div>`
      : `<p class="pantry-empty">Пока пусто — можно ничего не добавлять.</p>`;
    const first = Object.keys(PRODUCTS)[0];
    return `<section class="set-block" aria-labelledby="setPantryTitle">
      <div class="set-head"><span class="step-num" aria-hidden="true">3</span><div><h4 id="setPantryTitle">Что уже есть дома</h4><p>Запасы вычитаются из списка покупок. Например, 300 г гречки и 4 яйца — купите только недостающее. Остатки упаковок после недели можно перенести в кладовую.</p></div></div>
      ${list}
      <div class="pantry-add">
        <select id="pantryProduct" aria-label="Продукт для кладовой">${productOptionsHtml(draft)}</select>
        <input id="pantryAmount" type="text" inputmode="decimal" placeholder="Кол-во" aria-label="Количество">
        <span class="unit-tag" id="pantryUnitTag">${UNIT[PRODUCTS[first].unit] || ''}</span>
        <button class="btn btn-outline btn-sm" type="button" data-action="add-pantry">+ Добавить</button>
      </div>
      <p class="hint-text">Указывайте вес или объём в единицах продукта: граммы, миллилитры или штуки. Если продукт уже в списке, количество сложится.</p>
    </section>`;
  }
  function settingsBlockData() {
    return `<section class="set-block" aria-labelledby="setDataTitle">
      <div class="set-head"><span class="step-num" aria-hidden="true">4</span><div><h4 id="setDataTitle">Ваши данные</h4><p>Настройки, меню, чеки и накопления хранятся только в этом браузере. Можно скачать их файлом, загрузить на другом устройстве или удалить без следа.</p></div></div>
      <div class="data-row">
        <button class="btn btn-outline btn-sm" type="button" data-action="export">Скачать данные</button>
        <button class="btn btn-outline btn-sm" type="button" data-action="import">Загрузить из файла</button>
        <button class="btn btn-outline btn-sm btn-danger" type="button" data-action="reset">Сбросить всё</button>
      </div>
    </section>`;
  }

  function settingsError(msg) {
    if (!ui.settings) return;
    ui.settingsError = msg;
    const body = $('#settingsBody');
    if (body) {
      const old = body.querySelector('.settings-error'); if (old) old.remove();
      const div = document.createElement('div'); div.className = 'settings-error'; div.setAttribute('role', 'alert'); div.textContent = msg;
      body.insertBefore(div, body.firstChild); body.scrollTop = 0;
    }
    toast(msg);
  }
  function findDraftMember(mid) {
    if (!ui.settings) return null;
    return ui.settings.draft.members.find(m => m.id === mid) || null;
  }
  function saveSettings() {
    if (!ui.settings) return;
    const { mode, draft } = ui.settings;
    const members = draft.members.map(m => ({ ...m, name: String(m.name || '').trim(), meals: { ...m.meals }, fav: [...(m.fav || [])], dislikes: [...(m.dislikes || [])], exclude: [...(m.exclude || [])] }));
    if (!members.length) return settingsError('Добавьте хотя бы одного человека.');
    if (members.some(m => !m.name)) return settingsError('Впишите имя каждому члену семьи — хотя бы одно слово.');
    if (members.some(m => !MEALS.some(k => m.meals[k]))) return settingsError('У каждого члена семьи должен остаться хотя бы один приём пищи: завтрак, обед или ужин.');
    const budget = num(draft.budget), usual = num(draft.usual);
    if (!(budget > 0)) return settingsError('Укажите бюджет на неделю больше нуля.');
    if (!(usual > 0)) return settingsError('Укажите привычные траты за неделю больше нуля — без них не посчитать экономию.');
    const beforeSig = planInputs(state);
    const merged = normalizeState({
      ...state, members, budget, usual, mode: draft.mode, weekdayLimit: draft.weekdayLimit, weekendLimit: draft.weekendLimit,
      calorieTarget: draft.calorieTarget, cooking: draft.cooking, equipment: draft.equipment, pantry: draft.pantry,
      plan: state.plan, onboarded: true, checks: state.checks, priceOverrides: state.priceOverrides, pinned: state.pinned,
      actual: state.actual, goal: state.goal, goalGroup: state.goalGroup, quickNote: state.quickNote
    });
    if (!merged) return settingsError('Не удалось применить настройки. Попробуйте ещё раз.');
    merged.onboarded = true;
    merged.tab = state.tab || 'today'; merged.day = state.day != null ? state.day : todayIdx();
    state = merged;
    cleanPinned();
    const needRegen = mode === 'onboarding' || !state.plan || beforeSig !== planInputs(state);
    ui.settings = null; ui.settingsError = null;
    const m = $('#settingsModal'); m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true');
    if (needRegen) {
      closeRecipeModal();
      const res = regenerate(false);
      if (!res) { renderDerived(); toast('Не удалось собрать меню. Проверьте настройки и попробуйте ещё раз.'); return; }
      renderDerived();
      const d = derive();
      toast(`Меню собрано: ${money(d.shop.receipt)}${d.hasBudget ? (d.rem >= -0.5 ? ' — в пределах лимита' : `, перерасход ${money(-d.rem)}`) : ''}. Покупки и заготовки уже пересчитаны.`);
      if (mode === 'onboarding') scrollToApp();
    } else {
      pruneChecks(); saveState(); renderDerived();
      toast('Настройки сохранены. Меню осталось прежним.');
    }
    syncBodyLock();
  }

  // ── «Есть 10 минут»: быстрый ужин на выбранный день ─────────
  function quickTen() {
    if (!state.plan) return;
    const day = state.day;
    if (!(Planner.basePortions(state, 'u') > 0)) {
      toast('Ужин никто из семьи не ест — быстрый вариант для ужина не нужен.');
      return;
    }
    const cur = Planner.getDayMeals(state, state.plan, day).u;
    if (!cur) {
      toast('На этот день ужин не запланирован. Измените настройки или соберите меню заново.');
      return;
    }
    const oldR = cur.recipe;
    if (oldR.active <= 10) {
      toast(`Ужин уже быстрый: «${oldR.name}» — ${oldR.active} мин у плиты.`);
      return;
    }
    const oldShop = Planner.calcShopping(state, state.plan);
    const group = cur.group;
    const candidates = [];
    for (const r of RECIPES) {
      if (r.meal !== 'u' || r.id === oldR.id || !Planner.recipeAllowed(state, r) || r.active > 10) continue;
      const np = clone(state.plan);
      let remaining = [];
      let newCookDay = null;
      if (group) {
        const idx = np.dinners.findIndex(g => g.recipe === group.recipe && g.days.includes(day));
        if (idx >= 0) {
          const g = np.dinners[idx];
          remaining = g.days.filter(x => x !== day);
          if (!remaining.length) np.dinners.splice(idx, 1);
          else {
            g.days = remaining;
            if (g.cookDay === day) g.cookDay = remaining[0];
            newCookDay = g.cookDay;
          }
        }
      }
      const quickGroup = { recipe: r.id, days: [day], cookDay: day };
      np.dinners.push(quickGroup);
      np.dinners.sort((a, b) => a.days[0] - b.days[0] || a.days.length - b.days.length);
      Planner.finalize(state, np);
      const shop = Planner.calcShopping(state, np);
      const delta = shop.receipt - oldShop.receipt;
      const dup = np.dinners.some(g => g !== quickGroup && g.recipe === r.id);
      const dupBreakfast = np.breakfasts.includes(r.id);
      const disliked = Planner.whoDislikes(state, r, 'u').length;
      candidates.push({ r, np, delta, remaining, newCookDay, dup: dup || dupBreakfast, disliked });
    }
    if (!candidates.length) {
      toast('Быстрого ужина до 10 минут под ваши ограничения и технику не нашлось. Попробуйте заменить блюдо вручную.');
      return;
    }
    candidates.sort((a, b) => (Number(a.dup) - Number(b.dup)) || (a.disliked - b.disliked) || (a.delta - b.delta) || (a.r.active - b.r.active));
    const best = candidates[0];
    const wasPinned = (state.pinned.u || []).includes(oldR.id);
    state.plan = best.np;
    if (wasPinned) {
      const arr = state.pinned.u || (state.pinned.u = []);
      const i = arr.indexOf(oldR.id); if (i >= 0) arr.splice(i, 1);
      if (!arr.includes(best.r.id)) arr.push(best.r.id);
    }
    const tomorrow = day + 1;
    let moved;
    if (!group || best.remaining.length === 0) {
      moved = `«${oldR.name}» убираем из меню на этот день.`;
    } else if (best.remaining.includes(tomorrow)) {
      if (best.newCookDay === tomorrow) {
        const rest = weekDayList(best.remaining);
        moved = best.remaining.length > 1
          ? `«${oldR.name}» переносится на завтра: завтра приготовите сразу на ${rest}.`
          : `«${oldR.name}» переносится на завтра — приготовите и поужинаете.`;
      } else {
        moved = `На завтра «${oldR.name}» остаётся по плану — разогреете.`;
      }
    } else if (best.newCookDay != null && best.newCookDay !== (group ? group.cookDay : null)) {
      moved = `«${oldR.name}» остаётся на ${weekDayList(best.remaining)} и готовится ${prepWhen(best.newCookDay)}; на завтра — другое блюдо по плану.`;
    } else if (tomorrow <= 6) {
      moved = `«${oldR.name}» остаётся на ${weekDayList(best.remaining)}; на завтра — другое блюдо по плану.`;
    } else {
      moved = `«${oldR.name}» остаётся на ${weekDayList(best.remaining)}; со следующей недели — новое меню.`;
    }
    const deltaNow = best.delta;
    const deltaTxt = deltaNow < -0.5 ? `Корзина дешевле на ${money(-deltaNow)}` : deltaNow > 0.5 ? `Корзина дороже на ${money(deltaNow)}` : 'Корзина не изменилась';
    state.quickNote = `Быстрый ужин: «${best.r.name}» — ${best.r.active} мин у плиты (всего ${best.r.total} мин). ${moved} ${deltaTxt}.`;
    pruneChecks();
    saveState();
    renderDerived();
    const d = derive();
    toast(`Быстрый ужин: «${best.r.name}» (${best.r.active} мин). Корзина — ${money(d.shop.receipt)}${d.hasBudget ? (d.rem >= -0.5 ? ', в лимите' : `, перерасход ${money(-d.rem)}`) : ''}.`);
  }

  // ── галерея блюд на лендинге ───────────────────────────────
  function initGallery() {
    const wrap = $('#dishGallery');
    if (!wrap || galleryRendered) return;
    wrap.innerHTML = Object.entries(GALLERY_META).map(([id, text]) => {
      const r = Planner.R[id];
      if (!r) return '';
      const kb = recipeKbju(r);
      const mealLabel = r.meal === 's' ? 'Обед' : r.meal === 'u' ? 'Ужин' : 'Завтрак';
      return `<article class="gallery-card">
        <div class="gc-photo">
          <img src="${esc(r.photo)}" alt="${esc(r.name)}" loading="lazy" width="640" height="420">
          <span class="gc-tag">${mealLabel}</span>
        </div>
        <div class="gc-body">
          <h3>${esc(r.name)}</h3>
          <p>${esc(text)}</p>
          <div class="gc-meta">
            <span><i>У плиты</i> ${r.active} мин</span>
            <span><i>Всего</i> ${r.total} мин</span>
            <span><i>На порцию</i> ${kb[0]} ккал · Б ${kb[1]} · Ж ${kb[2]} · У ${kb[3]}</span>
          </div>
        </div>
      </article>`;
    }).join('');
    galleryRendered = true;
  }

  // ── данные: экспорт, импорт, сброс, пример ──────────────────
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function exportData() {
    try {
      const now = new Date();
      const payload = {
        app: 'stol-na-nedelyu', version: 1,
        exportedAt: now.toISOString(),
        priceTable: PRICE_TABLE,
        data: state
      };
      const stamp = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
      downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }), `stol-na-nedelyu-${stamp}.json`);
      toast('Данные скачаны файлом JSON: настройки, меню, покупки, чеки и цель.');
    } catch (err) {
      toast('Не удалось скачать файл. Попробуйте ещё раз.');
    }
  }
  function handleImportFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast('Файл больше 5 МБ — это не похоже на копию данных планировщика.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const raw = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (!raw || typeof raw !== 'object' || !Array.isArray(raw.members)) {
          toast('Не удалось загрузить: в файле нет данных планировщика.');
          return;
        }
        const merged = normalizeState(raw);
        if (!merged) { toast('Не удалось загрузить: файл повреждён или имеет неверный формат.'); return; }
        merged.tab = 'today'; merged.day = todayIdx(); merged.onboarded = true;
        state = merged;
        const sm = $('#settingsModal'); if (sm) { sm.classList.remove('is-open'); sm.setAttribute('aria-hidden', 'true'); }
        ui.settings = null; ui.settingsError = null; ui.pendingDeposit = null; ui.depositDraft = '';
        closeRecipeModal();
        cleanPinned();
        let regenerated = false;
        if (!state.plan) { regenerated = !!regenerate(false); }
        if (state.plan) {
          saveState(); renderDerived();
          toast(`Данные загружены: семья, меню, покупки и накопления восстановлены.${regenerated ? ' Меню пересобрано под ваши настройки.' : ''}`);
          scrollToApp();
        } else {
          state.onboarded = false; renderPlaceholder(); openSettings('onboarding');
          toast('Данные загружены, но меню не собралось — проверьте настройки.');
        }
        syncBodyLock();
      } catch (err) {
        toast('Не удалось прочитать файл: это не JSON с данными планировщика.');
      }
    };
    reader.onerror = () => toast('Не удалось открыть файл. Попробуйте ещё раз.');
    reader.readAsText(file, 'utf-8');
  }
  function resetAll() {
    if (!window.confirm('Сбросить все данные? Меню, настройки, покупки, чеки и накопления по цели удалятся из этого браузера без возможности восстановить.')) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* хранилище недоступно — просто начнём заново */ }
    state = makeNewState();
    ui.recipe = null; ui.settings = null; ui.settingsError = null; ui.pendingDeposit = null; ui.depositDraft = '';
    closeRecipeModal();
    const sm = $('#settingsModal'); if (sm) { sm.classList.remove('is-open'); sm.setAttribute('aria-hidden', 'true'); }
    renderPlaceholder();
    openSettings('onboarding');
    toast('Данные удалены. Заполните анкету — соберём новое меню.');
  }
  function loadDemo(fromOnboarding) {
    if (!fromOnboarding && state.plan && state.onboarded) {
      if (!window.confirm('Загрузить пример на троих? Текущее меню, покупки, чеки и прогресс цели заменятся примером.')) return;
    }
    state = makeDemoState();
    ui.settings = null; ui.settingsError = null; ui.pendingDeposit = null; ui.depositDraft = '';
    closeRecipeModal();
    const sm = $('#settingsModal'); if (sm) { sm.classList.remove('is-open'); sm.setAttribute('aria-hidden', 'true'); }
    syncBodyLock();
    regenerate(false);
    renderDerived();
    toast('Загружен пример: Анна, Виктор и Миша. Меню, покупки и цель уже готовы — можно менять под себя.');
    scrollToApp();
  }
  function jumpToApp() {
    const app = $('#app'); if (!app) return;
    const root = document.documentElement; const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, Math.max(0, Math.round(app.getBoundingClientRect().top + window.scrollY - 86)));
    root.style.scrollBehavior = prev;
  }
  function scrollToApp() {
    const app = $('#app'); if (app) app.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function startFromLanding() {
    if (state.plan && state.onboarded) scrollToApp();
    else openSettings('onboarding');
  }

  // ── обновление денег без потери фокуса ──────────────────────
  function refreshActualUI(d) {
    const res = $('#actualResult'); if (res) res.innerHTML = actualResultHtml(d);
    const pill = $('#actualPill');
    if (pill) { pill.textContent = d.actual.entered ? 'факт' : 'прогноз'; pill.className = `pill ${d.actual.entered ? 'pill-ok' : 'pill-soft'}`; }
    const clearBtn = $('#clearActualBtn'); if (clearBtn) clearBtn.hidden = !d.actual.entered;
    const note = $('#actualModeNote'); if (note) note.textContent = d.actual.entered ? 'Показан факт. Цель ниже считается по факту.' : 'Пока показан прогноз по плану.';
    const goalWrap = $('#goalCardWrap'); if (goalWrap) goalWrap.innerHTML = goalCardHtml(d);
    renderMeta(d);
  }

  // ── обработчики интерфейса ──────────────────────────────────
  function goTab(tab, scroll) {
    if (!TABS.includes(tab)) return;
    if (!state.plan) {
      openSettings('onboarding');
      return;
    }
    state.tab = tab; saveState(); renderDerived();
    if (scroll) scrollToApp();
  }
  function goMoneyFromLanding() {
    if (!state.plan || !state.onboarded) {
      openSettings('onboarding');
      toast('Сначала соберите меню — экономия посчитается по вашему плану.');
      return;
    }
    state.tab = 'money'; saveState(); renderDerived(); scrollToApp();
  }

  function rerenderSettingsKeep(focusPred) {
    const body = $('#settingsBody'); const scroll = body ? body.scrollTop : 0;
    renderSettings();
    if (body) body.scrollTop = scroll;
    if (focusPred) {
      const el = $$('#settingsBody button, #settingsBody input, #settingsBody select').find(focusPred);
      if (el) el.focus({ preventScroll: true });
    }
  }
  function toggleChip(mid, listKey, val) {
    if (!ui.settings) return;
    const m = findDraftMember(mid); if (!m) return;
    if (!['fav', 'dislikes', 'exclude'].includes(listKey)) return;
    const arr = m[listKey] || (m[listKey] = []);
    const i = arr.indexOf(val);
    if (i >= 0) arr.splice(i, 1); else arr.push(val);
    rerenderSettingsKeep(el => el.dataset && el.dataset.action === 'toggle-chip' && el.dataset.mid === mid && el.dataset.list === listKey && el.dataset.val === val);
  }
  function changePortion(mid, delta) {
    const m = findDraftMember(mid); if (!m) return;
    m.portion = Math.round(clamp((+m.portion || 1) + delta, 0.25, 3) * 20) / 20;
    rerenderSettingsKeep(el => el.dataset && el.dataset.action === (delta > 0 ? 'portion-plus' : 'portion-minus') && el.dataset.mid === mid);
  }
  function addMember() {
    if (!ui.settings) return;
    const draft = ui.settings.draft;
    if (draft.members.length >= 12) { settingsError('В одной семье может быть не больше 12 человек.'); return; }
    const m = blankMember('');
    draft.members.push(m);
    rerenderSettingsKeep(el => el.dataset && (el.dataset.mfield === 'name' || el.dataset.action === 'portion-plus') && el.dataset.mid === m.id);
    const card = $$('#settingsBody .member-card').find(c => c.dataset.member === m.id);
    if (card) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const nameInput = $$('#settingsBody [data-mfield="name"]').find(x => x.dataset.mid === m.id);
    if (nameInput) nameInput.focus({ preventScroll: true });
  }
  function removeMember(mid) {
    if (!ui.settings) return;
    const draft = ui.settings.draft;
    if (draft.members.length <= 1) { toast('В семье должен остаться хотя бы один человек.'); return; }
    const i = draft.members.findIndex(m => m.id === mid);
    if (i < 0) return;
    const removed = draft.members[i];
    draft.members.splice(i, 1);
    rerenderSettingsKeep(el => el.dataset && el.dataset.action === 'add-member');
    toast(`«${removed.name || 'Без имени'}» убран(а) из анкеты. После сохранения порции и меню пересчитаются.`);
  }
  function setCooking(id) {
    if (!ui.settings || !['daily', 'every2', 'prep'].includes(id)) return;
    ui.settings.draft.cooking = id;
    rerenderSettingsKeep(el => el.dataset && el.dataset.action === 'set-cooking' && el.dataset.cooking === id);
  }
  function setMode(mode) {
    if (!ui.settings || !['budget', 'spend'].includes(mode)) return;
    ui.settings.draft.mode = mode;
    rerenderSettingsKeep(el => el.dataset && el.dataset.action === 'set-mode' && el.dataset.mode === mode);
  }
  function toggleEquip(key) {
    if (!ui.settings || key === 'stove' || !EQUIPMENT[key]) return;
    const draft = ui.settings.draft;
    const set = new Set(draft.equipment || []);
    if (set.has(key)) set.delete(key); else set.add(key);
    draft.equipment = [...set];
    rerenderSettingsKeep(el => el.dataset && el.dataset.action === 'toggle-equip' && el.dataset.equip === key);
  }
  function updatePantryUnit() {
    const sel = $('#pantryProduct'); const tag = $('#pantryUnitTag');
    if (!sel || !tag) return;
    const p = PRODUCTS[sel.value];
    tag.textContent = p ? (UNIT[p.unit] || '') : '';
  }
  function addPantryFromForm() {
    if (!ui.settings) return;
    const draft = ui.settings.draft;
    const sel = $('#pantryProduct'); const amt = $('#pantryAmount');
    const pid = sel ? sel.value : '';
    const p = PRODUCTS[pid];
    if (!p) { toast('Выберите продукт из списка.'); return; }
    const raw = amt ? amt.value : '';
    const q = num(raw);
    if (String(raw).trim() === '' || !(q > 0)) {
      toast(`Укажите количество больше нуля — для «${p.name}» это ${UNIT[p.unit] || 'единицы'}.`);
      if (amt) { amt.focus(); amt.select(); }
      return;
    }
    const add = round2(Math.min(q, 100000));
    const prev = +draft.pantry[pid] || 0;
    draft.pantry[pid] = round2(Math.min(100000, prev + add));
    rerenderSettingsKeep(el => el.id === 'pantryAmount');
    toast(`В кладовую добавлено: ${p.name} — ${fmtQty(add)} ${UNIT[p.unit] || ''}.`);
  }
  function removePantry(pid) {
    if (!ui.settings) return;
    delete ui.settings.draft.pantry[pid];
    rerenderSettingsKeep(el => el.id === 'pantryAmount');
  }
  function normalizePantryInput(pid, raw) {
    if (!ui.settings || !PRODUCTS[pid]) return;
    const draft = ui.settings.draft;
    const s = String(raw ?? '').trim();
    const v = num(s);
    if (s === '' || !(v > 0)) {
      delete draft.pantry[pid];
      rerenderSettingsKeep(el => el.dataset && el.dataset.pantryPid === pid);
      return;
    }
    const q = round2(Math.min(v, 100000));
    draft.pantry[pid] = q;
    const el = $$('#settingsBody [data-pantry-pid]').find(x => x.dataset.pantryPid === pid);
    if (el) el.value = fmtQty(q);
  }

  function applyGoalPrice(raw) {
    if (!state.goal) return;
    const g = state.goal;
    const preset = GOAL_PRESETS.find(p => p.id === g.id);
    const s = String(raw ?? '').trim();
    let price;
    if (s === '') {
      price = preset && !g.custom ? preset.price : 0;
    } else {
      const n = num(s);
      if (!(n >= 0)) { toast('Цена цели должна быть числом не меньше нуля.'); renderDerived(); return; }
      price = round2(Math.min(n, 100000000));
    }
    g.price = price;
    const isPresetPrice = !!preset && Math.abs(price - preset.price) < 0.005;
    if (isPresetPrice) { g.source = preset.source; g.date = preset.date; g.priceCustom = false; }
    else { g.source = 'Ваша цена'; g.date = '—'; g.priceCustom = true; }
    const remaining = Math.max(0, price - (+g.deposited || 0));
    if (ui.pendingDeposit != null && ui.pendingDeposit > remaining + 0.5) ui.pendingDeposit = null;
    saveState(); renderDerived();
    const d = derive();
    const weeks = weeksFor(remaining, d.hasUsual ? d.savingForecast : null);
    if (price > 0) toast(`Цена цели: ${money(price)}${g.priceCustom ? ' (ваша цена)' : ''}.${weeks == null ? ' Срок не рассчитывается: экономия по плану не положительная.' : weeks === 0 ? ' Цель уже накоплена.' : ` По плану — ${weeksText(weeks)}.`}`);
    else toast('Цена цели не указана — срок не рассчитываем.');
  }

  function updateShopBadge() {
    if (!state.plan) return;
    const shop = Planner.calcShopping(state, state.plan);
    const badge = $('#tabShopBadge');
    if (badge) { const n = remainingShopCount(shop); badge.textContent = n ? String(n) : ''; }
    $$('.app-tab').forEach(b => {
      const on = b.dataset.tab === state.tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('#mobileNav [data-mtab]').forEach(b => b.classList.toggle('is-on', b.dataset.mtab === state.tab));
  }

  function handleShopCheck(pid, checked) {
    if (!state.plan || !PRODUCTS[pid]) return;
    if (checked) state.checks[pid] = true; else delete state.checks[pid];
    saveState();
    const row = $$('#panel-shop .shop-item').find(r => r.dataset.shopRow === pid);
    if (row) row.classList.toggle('is-done', checked);
    updateShopBadge();
  }
  function handlePriceChange(pid, raw) {
    const p = PRODUCTS[pid]; if (!p) return;
    const s = String(raw ?? '').trim();
    if (s === '') {
      if (state.priceOverrides[pid] != null) {
        delete state.priceOverrides[pid]; saveState(); renderDerived();
        toast(`Вернули цену из таблицы: ${p.name} — ${money(p.price)}.`);
      } else renderDerived();
      return;
    }
    const val = num(s);
    if (!(val >= 1)) {
      toast('Цена упаковки должна быть не меньше 1 ₽ — оставили прежнюю.');
      renderDerived();
      return;
    }
    const price = round2(Math.min(val, 1000000));
    if (Math.abs(price - p.price) < 0.005) delete state.priceOverrides[pid];
    else state.priceOverrides[pid] = price;
    saveState(); renderDerived();
    const d = derive();
    toast(`Цена упаковки «${p.name}»: ${money(price)}. Корзина — ${money(d.shop.receipt)}${d.hasBudget ? (d.rem >= -0.5 ? ' в лимите' : `, перерасход ${money(-d.rem)}`) : ''}. Отметки покупок сохранены.`);
  }

  function handleAction(el) {
    const a = el.dataset.action;
    const ds = el.dataset;
    switch (a) {
      case 'start': startFromLanding(); break;
      case 'demo': loadDemo(!!(ui.settings && ui.settings.mode === 'onboarding')); break;
      case 'go-money': goMoneyFromLanding(); break;
      case 'settings': openSettings(state.plan && state.onboarded ? 'settings' : 'onboarding'); break;
      case 'shuffle': {
        if (!state.plan) { openSettings('onboarding'); break; }
        const res = regenerate(true);
        if (!res) { toast('Не удалось собрать другой вариант. Попробуйте ещё раз.'); break; }
        renderDerived();
        const d = derive();
        toast(`Собрали другой вариант меню: ${money(d.shop.receipt)}${d.hasBudget ? (d.rem >= -0.5 ? ' — в пределах лимита' : `, перерасход ${money(-d.rem)}`) : ''}.${pinnedCount() ? ' Закреплённые блюда остались в меню.' : ''}`);
        break;
      }
      case 'tab': goTab(ds.tab, true); break;
      case 'pick-day': {
        const day = +ds.day;
        if (Number.isInteger(day) && day >= 0 && day <= 6) {
          state.day = day; state.tab = 'today'; saveState(); renderDerived();
        }
        break;
      }
      case 'open-day': {
        const day = +ds.day;
        if (Number.isInteger(day) && day >= 0 && day <= 6) {
          state.day = day; state.tab = 'today'; saveState(); renderDerived();
        }
        break;
      }
      case 'cook': {
        const day = ds.day != null ? +ds.day : state.day;
        openRecipe(ds.meal, day, ds.recipe, 'recipe'); break;
      }
      case 'swap': {
        const day = ds.day != null ? +ds.day : state.day;
        openRecipe(ds.meal, day, null, 'swap'); break;
      }
      case 'pin': {
        togglePin(ds.meal, ds.recipe); break;
      }
      case 'close-recipe': closeRecipeModal(); break;
      case 'swap-back': {
        if (!ui.recipe) break;
        const ctx = { meal: ui.recipe.meal, day: ui.recipe.day };
        const item = state.plan ? Planner.getDayMeals(state, state.plan, ctx.day)[ctx.meal] : null;
        if (item) { ui.recipe = { mode: 'recipe', meal: ctx.meal, day: ctx.day, recipeId: item.recipeId }; renderRecipeModal(); }
        break;
      }
      case 'apply-swap': applySwap(ds.meal, +ds.day, ds.recipe); break;
      case 'quick': quickTen(); break;
      case 'trim-budget': trimBudget(); break;
      case 'copy-shop': copyShop(); break;
      case 'clear-checks': {
        if (!state.checks || !Object.keys(state.checks).length) break;
        state.checks = {}; saveState(); renderDerived();
        toast('Отметки покупок сброшены. Список остался прежним.');
        break;
      }
      case 'carry-leftover': carryLeftover(); break;
      case 'clear-actual': {
        state.actual = { receipts: '', extra: '' };
        saveState(); renderDerived();
        toast('Факт очищен — снова показан прогноз по плану.');
        break;
      }
      case 'deposit': {
        if (!state.goal) break;
        const input = $('#goalDepositInput');
        const raw = input ? input.value : '';
        ui.depositDraft = raw;
        const remaining = Math.max(0, (+state.goal.price || 0) - (+state.goal.deposited || 0));
        if (!((+state.goal.price || 0) > 0)) { toast('Сначала укажите цену цели — без неё не посчитать остаток.'); if (input) input.focus(); break; }
        if (remaining <= 0.5) { toast('Цель уже накоплена — откладывать больше нечего.'); break; }
        const amount = round2(num(raw));
        if (raw.trim() === '' || !(amount >= 1)) {
          toast('Введите сумму отчисления — хотя бы 1 ₽.');
          if (input) { input.focus(); input.select(); }
          break;
        }
        if (amount > remaining + 0.5) {
          toast(`Сумма больше остатка до цели (${money(remaining)}). Уменьшите её — или укажите ровно ${money(remaining)}.`);
          if (input) { input.focus(); input.select(); }
          break;
        }
        ui.pendingDeposit = Math.min(amount, remaining);
        ui.depositDraft = '';
        renderDerived();
        const confirmBtn = $('#goalCardWrap [data-action="confirm-deposit"]');
        if (confirmBtn) confirmBtn.focus({ preventScroll: true });
        toast(`Проверьте сумму ${money(ui.pendingDeposit)} и нажмите «Подтвердить» — только тогда она попадёт в накопления.`);
        break;
      }
      case 'confirm-deposit': {
        if (ui.pendingDeposit == null || !state.goal) break;
        const remaining = Math.max(0, (+state.goal.price || 0) - (+state.goal.deposited || 0));
        if (remaining <= 0.5) { ui.pendingDeposit = null; renderDerived(); toast('Цель уже накоплена.'); break; }
        const amount = round2(Math.min(ui.pendingDeposit, remaining));
        state.goal.deposited = round2((+state.goal.deposited || 0) + amount);
        ui.pendingDeposit = null; ui.depositDraft = '';
        saveState(); renderDerived();
        const left = Math.max(0, (+state.goal.price || 0) - state.goal.deposited);
        toast(left <= 0.5 ? `Отчисление ${money(amount)} подтверждено — цель накоплена!` : `Отчисление ${money(amount)} подтверждено. Накоплено ${money(state.goal.deposited)} из ${money(state.goal.price)}, осталось ${money(left)}.`);
        break;
      }
      case 'cancel-deposit': {
        ui.pendingDeposit = null; ui.depositDraft = '';
        renderDerived();
        toast('Отчисление отменено — в накопления ничего не добавлено.');
        break;
      }
      case 'reset-goal-progress': {
        if (!state.goal) break;
        if (!window.confirm('Сбросить накопленный прогресс по этой цели? Подтверждённые отчисления обнулятся.')) break;
        state.goal.deposited = 0; ui.pendingDeposit = null; ui.depositDraft = '';
        saveState(); renderDerived();
        toast('Прогресс по цели сброшен — накоплено 0 ₽.');
        break;
      }
      case 'pick-goal': {
        const p = GOAL_PRESETS.find(x => x.id === ds.goalId);
        if (!p) break;
        const carry = Math.max(0, +(state.goal && state.goal.deposited) || 0);
        state.goal = goalFromPreset(p.id);
        state.goal.deposited = Math.min(carry, state.goal.price);
        state.goalGroup = p.group;
        ui.pendingDeposit = null; ui.depositDraft = '';
        saveState(); renderDerived();
        toast(`Цель: «${p.title}» — ${money(p.price)}.${carry > 0.5 ? ` Подтверждённые накопления (${money(state.goal.deposited)}) перенесены.` : ''}`);
        break;
      }
      case 'goal-group': {
        if (!GOAL_GROUPS[ds.group]) break;
        state.goalGroup = ds.group;
        ui.pendingDeposit = null;
        saveState(); renderDerived();
        const tab = $$('#panel-money [data-action="goal-group"]').find(b => b.dataset.group === ds.group);
        if (tab) tab.focus({ preventScroll: true });
        break;
      }
      case 'save-custom-goal': {
        const titleEl = $('#customGoalTitle'); const priceEl = $('#customGoalPrice');
        const title = titleEl ? titleEl.value.trim() : '';
        const priceRaw = priceEl ? priceEl.value : '';
        const price = round2(num(priceRaw));
        if (!title) { toast('Впишите название своей цели — например, «Велосипед».'); if (titleEl) titleEl.focus(); break; }
        if (String(priceRaw).trim() === '' || !(price >= 1)) { toast('Укажите цену цели — сумму больше нуля.'); if (priceEl) { priceEl.focus(); priceEl.select(); } break; }
        const carry = Math.max(0, +(state.goal && state.goal.deposited) || 0);
        state.goal = {
          id: uid('goal'), group: 'personal', icon: '🎯', title: title.slice(0, 80), price: Math.min(price, 100000000),
          source: 'Ваша цена', date: '—', custom: true, priceCustom: true, deposited: 0
        };
        state.goal.deposited = Math.min(carry, state.goal.price);
        state.goalGroup = 'personal';
        ui.pendingDeposit = null; ui.depositDraft = '';
        saveState(); renderDerived();
        toast(`Своя цель «${title}» на ${money(state.goal.price)} поставлена.${carry > 0.5 ? ' Накопления перенесены.' : ''}`);
        break;
      }
      case 'add-member': addMember(); break;
      case 'remove-member': removeMember(ds.mid); break;
      case 'portion-minus': changePortion(ds.mid, -0.05); break;
      case 'portion-plus': changePortion(ds.mid, 0.05); break;
      case 'toggle-chip': toggleChip(ds.mid, ds.list, ds.val); break;
      case 'set-cooking': setCooking(ds.cooking); break;
      case 'set-mode': setMode(ds.mode); break;
      case 'toggle-equip': toggleEquip(ds.equip); break;
      case 'add-pantry': addPantryFromForm(); break;
      case 'remove-pantry': removePantry(ds.pid); break;
      case 'close-settings': closeSettings(); break;
      case 'save-settings': saveSettings(); break;
      case 'export': exportData(); break;
      case 'import': { const inp = $('#importFile'); if (inp) inp.click(); break; }
      case 'reset': resetAll(); break;
      default: break;
    }
  }

  function onDocumentClick(e) {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    if (t.id === 'recipeModal') { closeRecipeModal(); return; }
    if (t.id === 'settingsModal') { closeSettings(); return; }
    const actionEl = t.closest('[data-action]');
    if (actionEl) {
      if (actionEl.disabled) return;
      handleAction(actionEl);
      return;
    }
    const tabEl = t.closest('[data-tab]');
    if (tabEl) { goTab(tabEl.dataset.tab, false); return; }
    const mtabEl = t.closest('[data-mtab]');
    if (mtabEl) { goTab(mtabEl.dataset.mtab, true); return; }
  }

  function onDocumentInput(e) {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.matches('[data-actual]')) {
      const key = t.dataset.actual;
      if (key !== 'receipts' && key !== 'extra') return;
      if (!state.actual) state.actual = { receipts: '', extra: '' };
      state.actual[key] = t.value;
      saveState();
      refreshActualUI(derive());
      return;
    }
    if (!ui.settings) {
      if (t.id === 'goalDepositInput') ui.depositDraft = t.value;
      return;
    }
    const draft = ui.settings.draft;
    if (t.matches('[data-srange]')) {
      const key = t.dataset.srange;
      if (key !== 'weekdayLimit' && key !== 'weekendLimit') return;
      draft[key] = +t.value;
      const out = t.dataset.out ? document.getElementById(t.dataset.out) : null;
      if (out) out.textContent = `${t.value} мин`;
      return;
    }
    if (t.matches('[data-sfield]')) {
      const key = t.dataset.sfield;
      if (key === 'calorieTarget') return; // select обрабатывается в change
      if (key === 'budget' || key === 'usual') draft[key] = t.value;
      return;
    }
    if (t.matches('[data-mfield="name"]')) {
      const m = findDraftMember(t.dataset.mid); if (!m) return;
      m.name = t.value;
      const card = t.closest('.member-card');
      const avatar = card ? card.querySelector('.avatar') : null;
      if (avatar) avatar.textContent = (String(t.value).trim()[0] || '?').toUpperCase();
      return;
    }
    if (t.matches('[data-pantry-pid]')) {
      const pid = t.dataset.pantryPid;
      if (!PRODUCTS[pid]) return;
      const v = num(t.value);
      if (v > 0) draft.pantry[pid] = round2(Math.min(v, 100000));
      return;
    }
    if (t.id === 'goalDepositInput') { ui.depositDraft = t.value; return; }
  }

  function onDocumentChange(e) {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.id === 'importFile') {
      const f = t.files && t.files[0];
      t.value = '';
      handleImportFile(f);
      return;
    }
    if (t.matches('[data-shop-check]')) {
      handleShopCheck(t.dataset.shopCheck, t.checked);
      return;
    }
    if (t.matches('[data-price-pid]')) {
      handlePriceChange(t.dataset.pricePid, t.value);
      return;
    }
    if (t.matches('[data-goal-price]')) {
      applyGoalPrice(t.value);
      return;
    }
    if (t.matches('#pantryProduct')) { updatePantryUnit(); return; }
    if (t.matches('[data-pantry-pid]')) {
      normalizePantryInput(t.dataset.pantryPid, t.value);
      return;
    }
    if (t.matches('[data-actual]')) return; // уже обновлено на input
    if (!ui.settings) return;
    const draft = ui.settings.draft;
    if (t.matches('[data-mfield="age"]')) {
      const m = findDraftMember(t.dataset.mid); if (!m) return;
      const age = AGE_GROUPS[t.value] ? t.value : 'adult';
      m.age = age;
      m.portion = AGE_GROUPS[age].portion;
      const mid = m.id;
      rerenderSettingsKeep(el => el.dataset && el.dataset.mfield === 'age' && el.dataset.mid === mid);
      return;
    }
    if (t.matches('[data-mfield="meal"]')) {
      const m = findDraftMember(t.dataset.mid); if (!m) return;
      const meal = t.dataset.meal;
      if (!MEALS.includes(meal)) return;
      m.meals[meal] = t.checked;
      const lbl = t.closest('.meal-toggle');
      if (lbl) lbl.classList.toggle('is-on', t.checked);
      return;
    }
    if (t.matches('[data-sfield]')) {
      const key = t.dataset.sfield;
      if (key === 'calorieTarget') draft.calorieTarget = +t.value;
      else if (key === 'budget' || key === 'usual') draft[key] = t.value;
      return;
    }
    if (t.matches('[data-srange]')) {
      const key = t.dataset.srange;
      if (key === 'weekdayLimit' || key === 'weekendLimit') draft[key] = +t.value;
      return;
    }
    if (t.matches('#customGoalTitle, #customGoalPrice, #goalDepositInput, #pantryAmount')) return;
  }

  function trapFocus(e) {
    const rm = $('#recipeModal'), sm = $('#settingsModal');
    const open = rm && rm.classList.contains('is-open') ? rm : (sm && sm.classList.contains('is-open') ? sm : null);
    if (!open) return;
    const sel = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
    const items = $$(sel, open).filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (!open.contains(document.activeElement)) { e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function onDocumentKeydown(e) {
    if (e.key === 'Escape') {
      const rm = $('#recipeModal');
      if (rm && rm.classList.contains('is-open')) { closeRecipeModal(); return; }
      const sm = $('#settingsModal');
      if (sm && sm.classList.contains('is-open') && ui.settings && ui.settings.mode === 'settings') { closeSettings(); return; }
      return;
    }
    if (e.key === 'Enter') {
      const t = e.target;
      if (t instanceof Element) {
        if (t.id === 'pantryAmount' && ui.settings) { e.preventDefault(); addPantryFromForm(); return; }
        if (t.id === 'goalDepositInput' && state.plan && state.tab === 'money') { e.preventDefault(); const btn = $('#goalCardWrap [data-action="deposit"]'); if (btn) btn.click(); return; }
        if (t.id === 'customGoalPrice') { e.preventDefault(); const btn = $('#panel-money [data-action="save-custom-goal"]'); if (btn) btn.click(); return; }
      }
    }
    if (e.key === 'Tab') trapFocus(e);
  }

  // ── запуск ──────────────────────────────────────────────────
  function init() {
    initGallery();
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('input', onDocumentInput);
    document.addEventListener('change', onDocumentChange);
    document.addEventListener('keydown', onDocumentKeydown);
    window.addEventListener('pagehide', () => { if (state && state.plan) saveState(); });
    if (state.plan && state.onboarded) {
      pruneChecks();
      renderDerived();
      jumpToApp();
    } else {
      renderPlaceholder();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
