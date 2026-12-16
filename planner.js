/* Стол на неделю — планировщик: подбор меню, покупки, время, замены. */
const Planner = (() => {
  const R = Object.fromEntries(RECIPES.map(r => [r.id, r]));
  const MEAL_NAMES = { z: "завтрак", s: "обед", u: "ужин" };

  // ── утилиты ─────────────────────────────────────────────────
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n;

  // ── правила семьи ───────────────────────────────────────────
  function aggregateExclusions(state) {
    const s = new Set();
    for (const m of state.members) for (const ex of (m.exclude || [])) s.add(ex);
    return s;
  }
  function recipeAllowed(state, recipe) {
    if (recipe.equip.length && !recipe.equip.some(t => t === "stove" || (state.equipment || []).includes(t))) return false;
    const tags = recipeTags(recipe);
    for (const ex of aggregateExclusions(state)) if (tags.has(ex)) return false;
    return true;
  }
  function eatingMembers(state, meal) {
    return state.members.filter(m => m.meals && m.meals[meal]);
  }
  function basePortions(state, meal) {
    let s = 0;
    for (const m of eatingMembers(state, meal)) s += +m.portion || 0;
    return round(s, 3);
  }
  function effectivePortions(state, plan, meal) {
    return basePortions(state, meal) * (plan.factor || 1);
  }
  function whoDislikes(state, recipe, meal) {
    const out = [];
    for (const m of state.members) {
      if (!m.meals) continue;
      if (meal) { if (!m.meals[meal]) continue; }
      else if (!m.meals.z && !m.meals.s && !m.meals.u) continue;
      for (const pid of (m.dislikes || [])) {
        if (recipe.ingredients[pid] != null) out.push({ member: m, product: PRODUCTS[pid] });
      }
    }
    return out;
  }
  function canKeep(state, recipe, size) {
    if (size <= 1) return true;
    if (size <= recipe.keep) return true;
    return (state.equipment || []).includes("freezer") && !!recipe.freezable;
  }
  function limitFor(state, cookDay) {
    return (cookDay < 0 || cookDay >= 5) ? (+state.weekendLimit || 60) : (+state.weekdayLimit || 30);
  }
  function groupsFor(style, meal) {
    if (style === "daily") return [0, 1, 2, 3, 4, 5, 6].map(d => ({ days: [d], cookDay: d }));
    if (style === "every2") return [
      { days: [0, 1], cookDay: 0 }, { days: [2, 3], cookDay: 2 },
      { days: [4, 5], cookDay: 4 }, { days: [6], cookDay: 6 }
    ];
    return [
      { days: [0, 1, 2], cookDay: -1 }, { days: [3, 4, 5], cookDay: 3 }, { days: [6], cookDay: 6 }
    ];
  }

  // ── КБЖУ и время ────────────────────────────────────────────
  function computeBaseKcalDay(plan) {
    let sum = 0, cnt = 0;
    for (let d = 0; d < 7; d++) {
      let k = 0;
      if (plan.breakfasts[d]) k += recipeKbju(R[plan.breakfasts[d]])[0];
      const lg = plan.lunches.find(g => g.days.includes(d));
      const dg = plan.dinners.find(g => g.days.includes(d));
      if (lg) k += recipeKbju(R[lg.recipe])[0];
      if (dg) k += recipeKbju(R[dg.recipe])[0];
      if (k > 0) { sum += k; cnt++; }
    }
    return cnt ? sum / cnt : 0;
  }
  function finalize(state, plan) {
    const base = computeBaseKcalDay(plan) || 1;
    plan.factor = round(clamp((+state.calorieTarget || 2000) / base, 0.7, 1.6), 3);
    plan.signature = plan.breakfasts.join(",") + "|" +
      plan.lunches.map(g => g.recipe + ":" + g.days.join("-")).join(",") + "|" +
      plan.dinners.map(g => g.recipe + ":" + g.days.join("-")).join(",");
    return plan;
  }
  function planKbjuDay(state, plan, day) {
    const k = [0, 0, 0, 0];
    const f = plan.factor || 1;
    const add = id => { recipeKbju(R[id]).forEach((v, i) => { k[i] += v * f; }); };
    if (plan.breakfasts[day]) add(plan.breakfasts[day]);
    const lg = plan.lunches.find(g => g.days.includes(day)); if (lg) add(lg.recipe);
    const dg = plan.dinners.find(g => g.days.includes(day)); if (dg) add(dg.recipe);
    return k.map(v => Math.round(v));
  }
  function averageKbju(state, plan) {
    const sum = [0, 0, 0, 0];
    for (let d = 0; d < 7; d++) planKbjuDay(state, plan, d).forEach((v, i) => { sum[i] += v; });
    return sum.map(v => Math.round(v / 7));
  }
  function planTime(state, plan) {
    let breakfast = 0;
    plan.breakfasts.forEach(id => { if (id) breakfast += R[id].active; });
    let main = 0;
    [...plan.lunches, ...plan.dinners].forEach(g => { main += R[g.recipe].active; });
    const totalMin = breakfast + main;
    return { breakfast, main, totalMin };
  }
  function planLoads(state, plan) {
    const loads = {};
    for (let d = 0; d < 7; d++) {
      let v = 0;
      if (plan.breakfasts[d]) v += R[plan.breakfasts[d]].active;
      [...plan.lunches, ...plan.dinners].forEach(g => { if (g.cookDay === d) v += R[g.recipe].active; });
      loads[d] = v;
    }
    // накануне (воскресенье до недели)
    let eve = 0;
    [...plan.lunches, ...plan.dinners].forEach(g => { if (g.cookDay === -1) eve += R[g.recipe].active; });
    if (eve > 0) loads["-1"] = eve;
    return loads;
  }
  function planOverflow(state, plan) {
    const loads = planLoads(state, plan);
    const days = [];
    let total = 0;
    for (const [k, v] of Object.entries(loads)) {
      const cookDay = +k, lim = limitFor(state, cookDay);
      if (v > lim) { days.push({ cookDay, load: v, limit: lim, over: v - lim }); total += v - lim; }
    }
    return { total, days };
  }
  function planSessions(state, plan) {
    const map = new Map();
    const add = (g, meal) => {
      const r = R[g.recipe];
      if (!map.has(g.cookDay)) map.set(g.cookDay, []);
      map.get(g.cookDay).push({
        meal, recipeId: g.recipe, days: g.days, cookDay: g.cookDay, size: g.days.length,
        active: r.active, total: r.total, keepDays: r.keep,
        freeze: g.days.length > r.keep && (state.equipment || []).includes("freezer") && r.freezable
      });
    };
    plan.lunches.forEach(g => add(g, "s"));
    plan.dinners.forEach(g => add(g, "u"));
    const sessions = [...map.entries()].sort((a, b) => a[0] - b[0]).map(([cookDay, items]) => ({
      cookDay, items, active: items.reduce((a, it) => a + it.active, 0), limit: limitFor(state, cookDay)
    }));
    const time = planTime(state, plan);
    const overflow = planOverflow(state, plan);
    return { sessions, ...time, overflow, loads: planLoads(state, plan) };
  }

  // ── покупки ─────────────────────────────────────────────────
  function aggregateNeeds(state, plan) {
    const needs = {};
    const addRecipe = (id, mult) => {
      const r = R[id]; if (!r) return;
      for (const [pid, q] of Object.entries(r.ingredients)) needs[pid] = (needs[pid] || 0) + q * mult;
    };
    const effZ = effectivePortions(state, plan, "z");
    const effS = effectivePortions(state, plan, "s");
    const effU = effectivePortions(state, plan, "u");
    plan.breakfasts.forEach(id => { if (id) addRecipe(id, effZ); });
    plan.lunches.forEach(g => addRecipe(g.recipe, effS * g.days.length));
    plan.dinners.forEach(g => addRecipe(g.recipe, effU * g.days.length));
    return needs;
  }
  function getPrice(state, pid) {
    const p = PRODUCTS[pid];
    const ov = state.priceOverrides && state.priceOverrides[pid];
    return ov != null && isFinite(ov) ? +ov : p.price;
  }
  function calcShopping(state, plan) {
    const needs = aggregateNeeds(state, plan);
    const rows = [];
    let receipt = 0, eaten = 0, leftoverValue = 0, packsTotal = 0, boughtRows = 0;
    for (const [pid, need] of Object.entries(needs)) {
      if (need <= 1e-9) continue;
      const p = PRODUCTS[pid]; if (!p) continue;
      const stock = Math.min(need, Math.max(0, +(state.pantry?.[pid] || 0)));
      const toBuy = Math.max(0, need - stock);
      const packs = toBuy > 1e-6 ? Math.ceil(toBuy / p.pack - 1e-9) : 0;
      const price = getPrice(state, pid);
      const sum = packs * price;
      const row = {
        pid, name: p.name, cat: p.cat, unit: p.unit, pack: p.pack, packLabel: p.packLabel,
        need, stock, toBuy, packs, price, basePrice: p.price, sum,
        eaten: need / p.pack * price,
        leftover: packs ? packs * p.pack - toBuy : 0,
        leftoverValue: packs ? Math.max(0, packs * p.pack - toBuy) / p.pack * price : 0
      };
      receipt += sum; eaten += row.eaten; leftoverValue += row.leftoverValue; packsTotal += packs;
      if (packs > 0) boughtRows++;
      rows.push(row);
    }
    const catIndex = c => { const i = CAT_ORDER.indexOf(c); return i < 0 ? 99 : i; };
    rows.sort((a, b) => catIndex(a.cat) - catIndex(b.cat) || b.sum - a.sum);
    return { rows, needs, receipt, eaten, leftoverValue, packsTotal, boughtRows, budget: +state.budget || 0 };
  }

  // ── сборка плана по слотам ──────────────────────────────────
  function buildSlots(state) {
    const slots = [];
    if (basePortions(state, "z") > 0) {
      for (let d = 0; d < 7; d++) slots.push({ key: "z:" + d, meal: "z", kind: "breakfast", days: [d], cookDay: d, size: 1 });
    }
    for (const meal of ["s", "u"]) {
      if (basePortions(state, meal) <= 0) continue;
      for (const g of groupsFor(state.cooking || "every2", meal)) {
        slots.push({ key: meal + ":" + g.cookDay, meal, kind: "main", days: g.days, cookDay: g.cookDay, size: g.days.length });
      }
    }
    return slots;
  }
  function candidatesFor(state, slot, strictTime = true) {
    const lim = limitFor(state, slot.cookDay);
    return RECIPES.filter(r =>
      r.meal === slot.meal &&
      recipeAllowed(state, r) &&
      (slot.kind === "breakfast" || canKeep(state, r, slot.size)) &&
      (!strictTime || r.active <= lim)
    );
  }
  function planFromAssignment(state, slots, assign) {
    const plan = { breakfasts: Array(7).fill(null), lunches: [], dinners: [], factor: 1 };
    slots.forEach((sl, i) => {
      const id = assign[i]; if (!id) return;
      if (sl.meal === "z") plan.breakfasts[sl.days[0]] = id;
      else {
        const g = { days: sl.days.slice(), cookDay: sl.cookDay, recipe: id };
        (sl.meal === "s" ? plan.lunches : plan.dinners).push(g);
      }
    });
    plan.lunches.sort((a, b) => a.cookDay - b.cookDay);
    plan.dinners.sort((a, b) => a.cookDay - b.cookDay);
    return finalize(state, plan);
  }

  function makeOne(state, rnd, avoid, boost = 1) {
    const slots = buildSlots(state);
    const assign = new Array(slots.length).fill(null);
    const used = { z: new Set(), s: new Set(), u: new Set() };
    const load = {};
    const stats = { proteins: {}, fish: 0, red: 0, veg: 0, usedMain: 0 };
    const allowed = r => recipeAllowed(state, r);

    const record = (slot, r) => {
      if (slot.meal !== "z") {
        stats.proteins[r.protein] = (stats.proteins[r.protein] || 0) + 1;
        if (r.protein === "fish" || r.protein === "seafood") stats.fish++;
        if (r.protein === "beef" || r.protein === "pork") stats.red++;
        if (r.protein === "veg" || r.protein === "legume") stats.veg++;
      }
      used[slot.meal].add(r.id);
      load[slot.cookDay] = (load[slot.cookDay] || 0) + r.active;
    };

    // 1. закреплённые блюда стараемся поставить первыми
    for (const meal of ["z", "s", "u"]) {
      const pinned = [...new Set((state.pinned && state.pinned[meal]) || [])].map(id => R[id]).filter(Boolean);
      for (const r of pinned) {
        if (r.meal !== meal || !allowed(r)) continue;
        const free = slots.map((sl, i) => ({ sl, i })).filter(x => x.sl.meal === meal && assign[x.i] == null &&
          (x.sl.kind === "breakfast" || canKeep(state, r, x.sl.size)) && r.active <= limitFor(state, x.sl.cookDay));
        // сначала слоты, где хватает времени
        const good = free.filter(x => (load[x.sl.cookDay] || 0) + r.active <= limitFor(state, x.sl.cookDay));
        const pool = good.length ? good : free;
        if (!pool.length) continue;
        const pick = pool[Math.floor(rnd() * pool.length)];
        assign[pick.i] = r.id; record(pick.sl, r);
      }
    }

    // 2. остальные слоты в случайном порядке, сначала более дефицитные
    let rest = slots.map((sl, i) => ({ sl, i })).filter(x => assign[x.i] == null);
    rest = rest.map(x => ({ ...x, order: rnd() + candidatesFor(state, x.sl).length * 0.05 }))
      .sort((a, b) => a.order - b.order);

    for (const { sl, i } of rest) {
      let cands = candidatesFor(state, sl);
      if (!cands.length) cands = candidatesFor(state, sl, false);
      if (!cands.length) continue;
      let pool = cands.filter(r => !used[sl.meal].has(r.id));
      if (!pool.length) pool = cands;
      const eaters = eatingMembers(state, sl.meal);
      const lim = limitFor(state, sl.cookDay);
      const curLoad = load[sl.cookDay] || 0;

      const scored = pool.map(r => {
        let s = 0;
        const cost = recipeBaseCost(r);
        if (sl.meal === "z") {
          s -= r.active * 0.045;
          s -= cost * (state.mode === "budget" ? 0.014 * boost : 0.003);
          if (r.cats.includes("veg")) s += 0.5;
          s += (rnd() - 0.5) * 1.8;
        } else {
          if (r.protein === "fish" || r.protein === "seafood") s += stats.fish === 0 ? 2.6 : (stats.fish < 2 ? 1.5 : 0.3);
          else if (r.protein === "legume" || r.protein === "veg") s += 1.2 + (stats.veg < 2 ? 1.4 : 0.2);
          else if (r.protein === "beef" || r.protein === "pork") s -= stats.red >= 2 ? 3.2 : 0.5;
          else s += 0.7;
          s -= (stats.proteins[r.protein] || 0) * 0.9;
          if (r.cats.includes("veg")) s += 0.8;
          if (sl.meal === "s" && r.cats.includes("soup")) s += 0.7;
          if (sl.meal === "u" && r.cats.includes("soup")) s -= 1.2;
          s -= r.active * 0.04;
          s -= state.mode === "budget" ? cost * 0.032 * boost : cost * 0.003;
          if (sl.meal === "s") s -= r.active * 0.03;
          s += (rnd() - 0.5) * 2.0;
        }
        for (const m of eaters) {
          if (r.cats.some(c => (m.fav || []).includes(c))) s += 1.15;
          for (const pid of (m.dislikes || [])) if (r.ingredients[pid] != null) s -= 2.3;
        }
        const next = curLoad + r.active;
        if (next > lim) s -= (next - lim) * 3.0 + 4.5;
        else s += 0.5;
        return { r, s };
      });

      scored.sort((a, b) => b.s - a.s);
      const top = scored.slice(0, Math.min(5, scored.length));
      const maxS = top[0].s;
      const weights = top.map(x => Math.exp((x.s - maxS) / 1.1));
      let sum = weights.reduce((a, b) => a + b, 0), pick = rnd() * sum, chosen = top[0].r;
      for (let k = 0; k < top.length; k++) { pick -= weights[k]; if (pick <= 0) { chosen = top[k].r; break; } }
      assign[i] = chosen.id;
      record(sl, chosen);
    }
    return planFromAssignment(state, slots, assign);
  }

  function evaluatePlan(state, plan, shop, boost = 1) {
    shop = shop || calcShopping(state, plan);
    const receipt = shop.receipt;
    const budget = +state.budget || 0;
    const overflow = planOverflow(state, plan);
    const time = planTime(state, plan);
    const kb = averageKbju(state, plan);
    let score = 0;

    if (receipt > budget) score -= 420 + (receipt - budget) * 0.11 * boost;
    else if (state.mode === "spend") score -= Math.abs(budget * 0.92 - receipt) * 0.008;
    else score -= receipt * 0.014;

    score -= Math.abs(kb[0] - (+state.calorieTarget || 2000)) / 100 * 1.4;
    score -= time.totalMin * 0.04;
    score -= overflow.total * 3.2;

    const mains = [...plan.lunches, ...plan.dinners];
    const uniq = new Set(mains.map(g => g.recipe));
    score += uniq.size * 1.4;
    score -= (mains.length - uniq.size) * (boost > 1 ? 6 : 4.5);
    let fish = 0, light = 0, red = 0;
    mains.forEach(g => {
      const r = R[g.recipe], w = g.days.length;
      if (r.protein === "fish" || r.protein === "seafood") fish += w;
      if (["veg", "legume", "dairy", "eggs"].includes(r.protein)) light += w;
      if (r.protein === "beef" || r.protein === "pork") red += w;
    });
    score += fish >= 2 ? 4.5 : fish * 1.6;
    score += light >= 4 ? 3 : light * 0.5;
    if (red > 2) score -= (red - 2) * 1.6;
    score += new Set(plan.breakfasts.filter(Boolean)).size * 1.1;

    for (const m of state.members) {
      for (const meal of ["z", "s", "u"]) {
        if (!m.meals || !m.meals[meal]) continue;
        if (meal === "z") {
          for (const id of plan.breakfasts) {
            if (!id) continue;
            const r = R[id];
            if (r.cats.some(c => (m.fav || []).includes(c))) score += 0.45;
            for (const pid of (m.dislikes || [])) if (r.ingredients[pid] != null) score -= 1.8;
          }
        } else {
          const groups = meal === "s" ? plan.lunches : plan.dinners;
          for (const g of groups) {
            const r = R[g.recipe], w = Math.sqrt(g.days.length) * 1.15;
            if (r.cats.some(c => (m.fav || []).includes(c))) score += 0.9 * w;
            for (const pid of (m.dislikes || [])) if (r.ingredients[pid] != null) score -= 2.8 * w;
          }
        }
      }
    }
    return { score, overflow, receipt, kb };
  }

  function generate(state, opts = {}) {
    const iter = opts.iterations || 380;
    const baseSeed = opts.seed != null ? opts.seed : (Date.now() % 100000) + 17;
    const avoid = opts.avoid || null;
    let best = null, bestAny = null;
    const runPass = (count, boost, offset) => {
      for (let i = 0; i < count; i++) {
        const rnd = rng(baseSeed + (offset + i) * 7919);
        const plan = makeOne(state, rnd, avoid, boost);
        const shop = calcShopping(state, plan);
        const ev = evaluatePlan(state, plan, shop, boost);
        const cand = { plan, ...ev };
        if (!bestAny || ev.score > bestAny.score) bestAny = cand;
        if (avoid && plan.signature === avoid) continue;
        if (!best || ev.score > best.score) best = cand;
      }
    };
    runPass(iter, 1, 0);
    // если не укладываемся в бюджет — включаем бережливый режим подбора
    if (best && state.mode === "budget" && best.receipt > (+state.budget || 0)) {
      best = null; bestAny = null;
      runPass(180, 2.6, iter);
      let plan = (best || bestAny).plan;
      if (calcShopping(state, plan).receipt > +state.budget) {
        const opt = optimizeBudget(state, plan);
        if (calcShopping(state, opt).receipt < calcShopping(state, plan).receipt) plan = opt;
      }
      const shop = calcShopping(state, plan);
      return { plan, score: evaluatePlan(state, plan, shop).score, overflow: planOverflow(state, plan), shop };
    }
    const chosen = best || bestAny;
    if (!chosen) return null;
    return { plan: chosen.plan, score: chosen.score, overflow: chosen.overflow, shop: calcShopping(state, chosen.plan) };
  }

  // ── день, замена, оптимизация ───────────────────────────────
  function resolveGroup(plan, meal, day) {
    const groups = meal === "s" ? plan.lunches : meal === "u" ? plan.dinners : null;
    if (!groups) return null;
    for (let idx = 0; idx < groups.length; idx++) {
      const g = groups[idx];
      const pos = g.days.indexOf(day);
      if (pos >= 0) return { group: g, idx, pos };
    }
    return null;
  }
  function getDayMeals(state, plan, day) {
    const out = {};
    // завтрак
    const zid = plan.breakfasts[day];
    if (zid && R[zid]) {
      const r = R[zid];
      out.z = {
        recipeId: zid, recipe: r, status: { label: r.active <= 3 && !r.equip.length ? "без плиты" : "готовим", cls: "cook" },
        note: `${r.active} мин`, group: null, groupIdx: -1, affects: [day]
      };
    } else out.z = null;
    for (const meal of ["s", "u"]) {
      const res = resolveGroup(plan, meal, day);
      if (!res) { out[meal] = null; continue; }
      const r = R[res.group.recipe];
      let status;
      if (res.group.cookDay === day) status = { label: "готовим", cls: "cook" };
      else if (res.group.cookDay < 0 && res.pos < r.keep) status = { label: "из заготовки", cls: "left" };
      else if (res.pos >= r.keep && res.group.days.length > r.keep) status = { label: "из морозилки", cls: "frz" };
      else status = { label: "доедаем", cls: "left" };
      const cookLabel = res.group.cookDay < 0 ? "вс, накануне" : ["пн", "вт", "ср", "чт", "пт", "сб", "вс"][res.group.cookDay];
      out[meal] = {
        recipeId: r.id, recipe: r, status, group: res.group, groupIdx: res.idx,
        affects: res.group.days, cookDay: res.group.cookDay, cookLabel,
        note: res.group.days.length > 1
          ? `на ${res.group.days.length} дн. · готовим ${cookLabel}`
          : (res.group.cookDay === day ? `${r.active} мин` : `готовили ${cookLabel}`)
      };
    }
    return out;
  }
  function clonePlan(plan) { return JSON.parse(JSON.stringify(plan)); }

  function replaceDish(state, plan, meal, day, newId) {
    const p = clonePlan(plan);
    const r = R[newId]; if (!r) return p;
    if (meal === "z") { p.breakfasts[day] = newId; }
    else {
      const res = resolveGroup(p, meal, day);
      if (res) p[meal === "s" ? "lunches" : "dinners"][res.idx].recipe = newId;
    }
    return finalize(state, p);
  }
  function alternatives(state, plan, meal, day) {
    const slot = { meal, size: 1 };
    let excludeIdx = -1, current = null;
    if (meal === "z") current = plan.breakfasts[day];
    else {
      const res = resolveGroup(plan, meal, day);
      if (!res) return [];
      slot.size = res.group.days.length; excludeIdx = res.idx; current = res.group.recipe;
    }
    const usedElsewhere = new Set();
    if (meal === "z") plan.breakfasts.forEach((id, i) => { if (id && i !== day) usedElsewhere.add(id); });
    else (meal === "s" ? plan.lunches : plan.dinners).forEach((g, i) => { if (i !== excludeIdx) usedElsewhere.add(g.recipe); });
    return RECIPES.filter(r =>
      r.meal === meal && r.id !== current && recipeAllowed(state, r) &&
      (meal === "z" || canKeep(state, r, slot.size))
    ).map(r => {
      const np = replaceDish(state, plan, meal, day, r.id);
      const ns = calcShopping(state, np);
      const ov = planOverflow(state, np);
      return {
        recipe: r, receiptDelta: ns.receipt - calcShopping(state, plan).receipt,
        overflow: ov.total, usedElsewhere: usedElsewhere.has(r.id),
        kbju: recipeKbju(r).map(v => Math.round(v * (plan.factor || 1))),
        liked: state.members.filter(m => (m.meals || {})[meal] && r.cats.some(c => (m.fav || []).includes(c))).length,
        disliked: state.members.filter(m => (m.meals || {})[meal] && Object.keys(r.ingredients).some(pid => (m.dislikes || []).includes(pid))).length
      };
    }).sort((a, b) => (a.usedElsewhere - b.usedElsewhere) || (a.disliked - b.disliked) || (a.recipe.active - b.recipe.active));
  }

  function optimizeBudget(state, plan, opts = {}) {
    const allowDup = !!opts.allowDup;
    let p = clonePlan(plan);
    const pinned = state.pinned || { z: [], s: [], u: [] };
    for (let step = 0; step < 24; step++) {
      const curShop = calcShopping(state, p);
      if (curShop.receipt <= +state.budget) break;
      const curOv = planOverflow(state, p).total;
      let best = null;
      const consider = (np, delta) => {
        if (delta < -0.5 && (!best || delta < best.delta)) best = { delta, plan: np };
      };
      // завтраки
      for (let d = 0; d < 7; d++) {
        const id = p.breakfasts[d]; if (!id || (pinned.z || []).includes(id)) continue;
        for (const r of RECIPES) {
          if (r.meal !== "z" || r.id === id || !recipeAllowed(state, r)) continue;
          if (p.breakfasts.some((x, j) => j !== d && x === r.id)) continue;
          const np = clonePlan(p); np.breakfasts[d] = r.id; finalize(state, np);
          if (planOverflow(state, np).total > curOv) continue;
          consider(np, calcShopping(state, np).receipt - curShop.receipt);
        }
      }
      // обеды и ужины
      for (const meal of ["s", "u"]) {
        const key = meal === "s" ? "lunches" : "dinners";
        const arr = p[key];
        const counts = {};
        arr.forEach(g => { counts[g.recipe] = (counts[g.recipe] || 0) + 1; });
        for (let i = 0; i < arr.length; i++) {
          const g = arr[i];
          if ((pinned[meal] || []).includes(g.recipe)) continue;
          if (!allowDup && counts[g.recipe] > 1) continue;
          for (const r of RECIPES) {
            if (r.meal !== meal || r.id === g.recipe || !recipeAllowed(state, r)) continue;
            if (!canKeep(state, r, g.days.length)) continue;
            if (arr.some((x, j) => j !== i && x.recipe === r.id)) continue;
            const np = clonePlan(p); np[key][i].recipe = r.id; finalize(state, np);
            if (planOverflow(state, np).total > curOv) continue;
            consider(np, calcShopping(state, np).receipt - curShop.receipt);
          }
        }
      }
      if (best) { p = best.plan; continue; }
      if (!allowDup) break;
      // если без повторов бюджет не удержать — разрешаем повторы, но не рост времени
      let relaxed = null;
      for (const meal of ["s", "u"]) {
        const key = meal === "s" ? "lunches" : "dinners";
        const arr = p[key];
        for (let i = 0; i < arr.length; i++) {
          const g = arr[i];
          if ((pinned[meal] || []).includes(g.recipe)) continue;
          for (const r of RECIPES) {
            if (r.meal !== meal || r.id === g.recipe || !recipeAllowed(state, r) || !canKeep(state, r, g.days.length)) continue;
            const np = clonePlan(p); np[key][i].recipe = r.id; finalize(state, np);
            if (planOverflow(state, np).total > curOv + 1) continue;
            const delta = calcShopping(state, np).receipt - curShop.receipt;
            if (delta < -0.5 && (!relaxed || delta < relaxed.delta)) relaxed = { delta, plan: np };
          }
        }
      }
      if (!relaxed) break;
      p = relaxed.plan;
    }
    return p;
  }
  return {
    R, round, aggregateExclusions, recipeAllowed, eatingMembers, basePortions, effectivePortions,
    whoDislikes, canKeep, limitFor, groupsFor, computeBaseKcalDay, finalize, planKbjuDay, averageKbju,
    planTime, planLoads, planOverflow, planSessions, aggregateNeeds, getPrice, calcShopping,
    generate, resolveGroup, getDayMeals, replaceDish, alternatives, optimizeBudget, clonePlan
  };
})();
