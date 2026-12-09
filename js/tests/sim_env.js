// v12.17: sim_env.js — фабрика для sim.js, теперь на test_env.js (refactor-tests-fabrics-dup).
// Было: свой localStorage-mock + document-mock + files + new Function (дубль test_env.js).
// v12.17: makeAPI(..., full=true) — return-выражение (не expression).
const { makeAPI } = require('./test_env.js');

// returnExpr: все defineProperty + return {...}
const RET = [
  'Object.defineProperty(globalThis, `__state`, { get(){ return state; }, set(v){ state = v; }, configurable: true });',
  'Object.defineProperty(globalThis, `__lastTick`, { get(){ return lastTick; }, configurable: true });',
  'Object.defineProperty(globalThis, `__rtdSrc`, { get(){ return renderTickDelta.toString(); }, configurable: true });',
  'Object.defineProperty(globalThis, `__uuSrc`, { get(){ return updateUI.toString(); }, configurable: true });',
  'return { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, reset: () => { state = { ...DEFAULT_STATE }; }, DEFAULT: () => DEFAULT_STATE, cap: foodCapSlots, buyYield, buyLiteracy, expand: expandTerritory, assignPriest: () => { globalThis.__state.priests = Math.min(globalThis.__state.people, globalThis.__state.priests + 1); }, assignWood: () => { globalThis.__state.woodWorkers = Math.min(globalThis.__state.people, globalThis.__state.woodWorkers + 1); }, yCost: yieldCost, tCost: territoryCost, litCost: literacyCost, ui: updateUI, sciRate: scienceRate, nextTarget, prestigeN, prestigeMult: () => prestigeMult(), doPrestige, PRESTIGE_CAP: () => CONFIG.PRESTIGE.CAP, CONFIG };'
].join('\n');

const API = makeAPI(null, RET, true);

// --- helpers (были в sim.js scope, v11.74) ---
const fs = require('fs'), path = require('path');
const S = () => API.state();
const t = (id) => { const el = API.__els[id]; return el ? el.textContent.replace(/<[^>]+>/g, '') : ''; };

const htmlTd = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const ROWS = [
  { c: 'tick', cls: 'td-head', label: '⏱ тик' },
  { c: 'produced', cls: 'td-prod', label: '🌾 добыча' },
  { c: 'consumption', cls: 'td-cons', label: '🍽 потребление' },
  { c: 'net', cls: 'td-net', label: '🍞 net' },
  { c: 'sci', cls: 'td-sci', label: '🔬 наука' },
  { c: 'people', cls: 'td-people', label: '👥 население' },
];
const tdHtml = () => ROWS
  .map(r => {
    const netPos = (r.c === 'net') ? ' ' + (t('td-v-net') > 0 ? 'pos' : (t('td-v-net') < 0 ? 'neg' : 'zero')) : '';
    return 'td-row ' + r.cls + netPos + ' ' + r.label + ' ' + t('td-v-' + r.c) + ' ' + t('td-d-' + r.c);
  })
  .join('|');

const __origTick = API.tick;
let __lastD = null, __lastFood = null, __lastNoTick = false;
API.tick = () => { const b = { sci: S().science, people: S().people }; __origTick(); __lastD = { sci: S().science - b.sci, people: S().people - b.people }; __lastFood = API.computeFood(); __lastNoTick = false; };
const __origUi = API.ui;
API.ui = () => { __origUi(); __lastFood = API.computeFood(); __lastNoTick = true; };

const __set = (over) => { globalThis.__state = { ...globalThis.__state, ...over }; };
const fresh = (over={}) => { API.setState({ ...API.DEFAULT(), ...over }); };

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const passive = () => {};
const greedy = (t) => {
    const s = S();
    if (t % 10 === 0) { const target = Math.floor(s.people*0.1); while (s.priests < target && S().people - S().priests - S().woodWorkers > 0) API.assignPriest(); }
    if (t % 10 === 0) { const target = Math.floor(S().people*0.15); while (S().woodWorkers < target && S().people - S().priests - S().woodWorkers > 0) API.assignWood(); }
    const s2 = S();
    while (s2.literacyLevel < 10 && s2.science >= API.litCost(s2.literacyLevel)) API.buyLiteracy();
    while (S().yieldLevel < 20 && S().science >= API.yCost(S().yieldLevel)) API.buyYield();
    while (S().territoryLevel < 10 && S().science >= API.tCost(S().territoryLevel)) API.expand();
};
const wood10 = (t) => { if (t === 1) { for (let i=0;i<10;i++) API.assignWood(); } };

// v0.26: click - один клик/тик, самый дешёвый доступный апгрейд (реальный игрок, не bot-спам).
// v0.64: lit cap 100→400, yld cap 20→40 (в sync с CONFIG) — полный sink-тест до maxed.
const click = (t) => {
    const s = S();
    const opts = [];
    if (s.literacyLevel < 400) opts.push([API.litCost(s.literacyLevel), () => API.buyLiteracy()]);
    if (s.yieldLevel < 40) opts.push([API.yCost(s.yieldLevel), () => API.buyYield()]);
    if (s.territoryLevel < 10) opts.push([API.tCost(s.territoryLevel), () => API.expand()]);
    opts.sort((a,b) => a[0]-b[0]);
    for (const [c, fn] of opts) { if (S().science >= c) { fn(); return true; } }
    return false;
};

// v0.64: real player — click + 10% жрецов (кнопка жреца есть в игре).
// Mid-game sci-rate ×2-3 vs click-only → late maxGap падает.
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили, нужен surplus.
// Strategy: assign priests AND wood workers (stick bonus helps food production).
const realPlayer = (t) => {
    // v12.680: assign ww first (stick bonus), then priests (science)
    // ww target: 10% of people (provides stick bonus)
    { const wwTarget = Math.floor(S().people * 0.1); while (S().woodWorkers < wwTarget && S().people - S().priests - S().woodWorkers > 0) API.assignWood(); }
    // priests target: 5% of people (reduced from 10% to ensure survival)
    { const prTarget = Math.floor(S().people * 0.05); while (S().priests < prTarget && S().people - S().priests - S().woodWorkers > 0) API.assignPriest(); }
    return click(t);
};

module.exports = { API, S, t, tdHtml, __set, fresh, check, passive, greedy, wood10, click, realPlayer, get failures() { return failures; }, get els() { return API.__els; }, dir: API.dir, __lastD, __lastFood, __lastNoTick };
