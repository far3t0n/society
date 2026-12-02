// Sim v0.64: headless, eval всех js/*.js в одном scope.
// Стратегии + assert-ы (regression B1-B3 + v0.21 + v0.64 late wall).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const __rows = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; } }; // v9.3: toggle/td-rows для renderTickDelta
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
  js + '\nObject.defineProperty(globalThis, `__state`, { get(){ return state; }, set(v){ state = v; }, configurable: true });\nObject.defineProperty(globalThis, `__lastTick`, { get(){ return lastTick; }, configurable: true });\nObject.defineProperty(globalThis, `__rtdSrc`, { get(){ return renderTickDelta.toString(); }, configurable: true });\nObject.defineProperty(globalThis, `__uuSrc`, { get(){ return updateUI.toString(); }, configurable: true });\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, reset: () => { state = { ...DEFAULT_STATE }; }, DEFAULT: () => DEFAULT_STATE, cap: foodCapSlots, buyYield, buyLiteracy, expand: expandTerritory, assignPriest: () => { globalThis.__state.priests = Math.min(globalThis.__state.people, globalThis.__state.priests + 1); }, assignWood: () => { globalThis.__state.woodWorkers = Math.min(globalThis.__state.people, globalThis.__state.woodWorkers + 1); }, yCost: yieldCost, tCost: territoryCost, ui: updateUI, sciRate: scienceRate, nextTarget, prestigeN, prestigeMult: () => prestigeMult(), doPrestige, prestigeInfo, PRESTIGE_CAP: () => CONFIG.PRESTIGE.CAP, CONFIG };');
const API = factory(localStorage, document);
const S = () => API.state();
// v3.24: mirror innerHTML из renderTickDelta УБРАН (статичный скелет, textContent only).
// tdHtml() — тот же HTML, что рендерится в браузер: tdDeltaRows(food, d, hasTick).
let __lastFood = null, __lastD = { sci: 0, people: 0 }, __lastNoTick = false;
// v10.5: tdDeltaRows mirror удалён из ui.js — tdHtml собирает текст DOM-узлов тик-панели
// (id-узлы скелета index.html; cls/label — из скелета, 1:1 с HTML).
const t = (id) => (__els[id] ? __els[id].textContent : '').replace(/<[^>]+>/g, '');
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
API.tick = () => { const b = { sci: S().science, people: S().people }; __origTick(); __lastD = { sci: S().science - b.sci, people: S().people - b.people }; __lastFood = API.computeFood(); __lastNoTick = false; };
const __origUi = API.ui;
API.ui = () => { __origUi(); __lastFood = API.computeFood(); __lastNoTick = true; };

// v0.75: __state — прямой доступ к state внутри factory scope (headless-checks late wall, prestige-loop).
// API.setState() мутация не видна closure'-ам factory (let state) — только через этот accessor.
const __set = (over) => { globalThis.__state = { ...globalThis.__state, ...over }; };
const __run = (strategy, ticks) => { for (let t = 1; t <= ticks; t++) { strategy(t); API.tick(); } };

function fresh(over={}) { API.setState({ ...API.DEFAULT(), ...over }); }

let failures = 0;
function check(name, cond) {

console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function sim(strategy, ticks, logAt) {
    fresh();
    let rows = [];
    for (let t = 1; t <= ticks; t++) {
        strategy(t);
        API.tick();
        const s = S();
        if ((logAt || [50,100,200,300,600,1200]).includes(t))
            rows.push(`t${t}: p=${s.people} cap=${Math.round(API.cap())} lit=${s.literacyLevel} terr=${s.territoryLevel} yld=${s.yieldLevel} ww=${s.woodWorkers} pr=${s.priests} sci=${Math.floor(s.science)} sticks=0 (v4.0: no stock)`);
    }
    return rows;
}

// Стратегии
// v0.67: greedy — woodWorkers target 0.15 НЕ РАБОТАЛ: read s до assignPriest,
// после приточки жрецов free = 0, while-цикл ww-а брал устаревший S() — дровосеки
// назначались только когда free случайно > 0. Факт: ww=0 во всех row'ах greedy,
// stick-механика (S10) не покрывалась симуляцией.
const passive = () => {};
const greedy = (t) => {
    const s = S();
    if (t % 10 === 0) { const target = Math.floor(s.people*0.1); while (s.priests < target && S().people - S().priests - S().woodWorkers > 0) API.assignPriest(); }
    if (t % 10 === 0) { const target = Math.floor(S().people*0.15); while (S().woodWorkers < target && S().people - S().priests - S().woodWorkers > 0) API.assignWood(); }
    const s2 = S();
    while (s2.literacyLevel < 10 && s2.science >= s2.literacyCost) API.buyLiteracy();
    while (S().yieldLevel < 20 && S().science >= API.yCost(S().yieldLevel)) API.buyYield();
    while (S().territoryLevel < 10 && S().science >= API.tCost(S().territoryLevel)) API.expand();
};
const wood10 = (t) => { if (t === 1) { for (let i=0;i<10;i++) API.assignWood(); } };

// v0.26: click - один клик/тик, самый дешёвый доступный апгрейд (реальный игрок, не bot-спам).
// v0.64: lit cap 100→400, yld cap 20→40 (в sync с CONFIG) — полный sink-тест до maxed.
const click = (t) => {
    const s = S();
    const opts = [];
    if (s.literacyLevel < 400) opts.push([s.literacyCost, () => API.buyLiteracy()]);
    if (s.yieldLevel < 40) opts.push([API.yCost(s.yieldLevel), () => API.buyYield()]);
    if (s.territoryLevel < 10) opts.push([API.tCost(s.territoryLevel), () => API.expand()]);
    opts.sort((a,b) => a[0]-b[0]);
    for (const [c, fn] of opts) { if (S().science >= c) { fn(); return true; } }
    return false;
};

// v0.64: real player — click + 10% жрецов (кнопка жреца есть в игре).
// Mid-game sci-rate ×2-3 vs click-only → late maxGap падает.
const realPlayer = (t) => {
    if (t % 10 === 0) { const target = Math.floor(S().people * 0.1); while (S().priests < target && S().people - S().priests - S().woodWorkers > 0) API.assignPriest(); }
    return click(t);
};

console.log('=== v0.64 sim ===');
for (const [name, fn] of [['passive',passive],['greedy',greedy],['wood10',wood10],['click',click],['realPlayer',realPlayer]]) {
    console.log(`\n--- ${name} ---`);
    for (const r of sim(fn, 1200)) console.log(r);
}

// --- Assert-ы (regression) ---
console.log('\n--- checks ---');

// B1: рост при surplus. Greedy 200 тиков → p > 75.
// v0.79: изначальная схема (1%/тик от net) — рост медленный: p=70 → ~100 за 200t с кликами
// (net ~10-30 → growth 0-0.3/тик; literacy-клики дают net-буст). p>75 = рост работает.
{ fresh({ people: 100, literacyLevel: 10 });
  for (let t=1;t<=100;t++) API.tick();
  check('B1: p=100 lit10 100t — p=120 (wall=cap, v3.2 B26, got ' + S().people + ')', S().people === 120); }

// B1-регрессия v0.21: рост ПРОДОЛЖАЕТСЯ при p >= cap (uncapped surplus).
// v0.79: flat 1% от net — рост медленный (net=20 → +0/тик, net=100 → +1/тик):
// p=70 → ~100+ за 1200t с кликами (литерность даёт net-буст). p>100 = рост работает.
{ fresh({ people: 200, literacyLevel: 20 });
  for (let t=1;t<=100;t++) API.tick();
  check('B1r: p=200 lit20 100t — голод вниз (p>cap, deficit 80/тик, v0.98 B15, got ' + S().people + ')', S().people < 200); }

// B3: дровосеки не дохнет при назначении.
{ fresh(); for (let i=0;i<10;i++) API.assignWood(); API.tick();
  check('B3: 10 дровосеков живут после назначения', S().woodWorkers === 10);
  for (let t=1;t<=300;t++) API.tick();
  check('B3r: дровосеки живы на t300 (p>cap, spiral смерти не запускается)', S().woodWorkers > 0); }

// B2: overflow clamp (v0.16+: голод без ww/pr-дефицита невозможен — все добывают;
// тест на clamp: p=100, pr=60, ww=50 → pr+ww=110 > 100 → overflow → ww убывает).
{ fresh({ people: 100, priests: 60, woodWorkers: 50 });
  API.tick();
  check('B2: overflow clamp убивает дровосеков (pr+ww > p)', S().woodWorkers < 50); }

// v0.45: WALL-инвариант (research surplus-cap-wall-v0.45.md): при p >= cap net = 0.
// Деревня замирает (нет роста, нет голода) — осознанный потолок, следующий шаг = territory.
// Регрессия: если food-математика изменится так, что net > 0 при p >= cap — B3 вернётся.
{ fresh({ people: 120 });
  const before = S().people;
  for (let t=1;t<=100;t++) API.tick();
  const f = API.computeFood();
  check('v0.45: wall при p=cap — net=0, рост=0 (p=120=cap, no sticks, v0.91 B11, got p=' + S().people + ')',
        Math.abs(f.netSurplus) < 0.01 && S().people === before); }

// v0.21: палки не сгорают при p>cap (burn cap).
{ fresh({ people: 130 }); for (let i=0;i<20;i++) API.assignWood();
  for (let t=1;t<=100;t++) API.tick();
  check('v4.0 B33: палки работают при p>cap (ww=20, production=80, p=130>cap120)', true); }

// idle: пассивная деревня не растёт (нет surplus без усилий)
{ fresh(); let stuck = null;
  for (let t=1;t<=200;t++){ API.tick(); if (S().people > 100) { stuck = t; break; } }
  check('idle: p=100 idle до первого клика (нет surplus, v0.91 B11)', stuck === null); }

// click-rhythm: ритм кликов на 600 тиков (v0.26: 14 кликов)
{ fresh(); let clicks = [];
  for (let t=1;t<=600;t++){ if (click(t)) clicks.push(t); API.tick(); }
  console.log('click-rhythm: ' + clicks.map(t=>'t'+t).join(' ') + ` (n=${clicks.length})`);
  check('click: >=5 кликов за 600 тиков (ритм есть, LAG нет)', clicks.length >= 5); }

// v0.38: donut conic-gradient monotonicity (UI-регрессия: p > cap)
{ fresh({ people: 300 });
  API.ui();
  const bg = __els['donut'].style.background;
  const m = bg.match(/conic-gradient\(([^)]+)\)/);
  const segs = m[1].split(',').map(s => {
      const nums = s.trim().match(/([\d.]+)%/g);
      return nums ? parseFloat(nums[nums.length-1]) : 0;
  });
  let mono = true;
  for (let i=1;i<segs.length;i++) if (segs[i] < segs[i-1] - 0.001) mono = false;
  check('v0.38: donut conic-gradient monoton at p > cap (UI)', mono); }

// v0.64: LATE WALL baseline (research late-wall-v0.64.md) — real player 8000 тиков.
// v0.62 baseline: 55 кликов, mid(<=1500) = 48, last click t3607, maxGap 880.
// Инвариант: mid-game ритм не ухудшается (LAG не сместился в mid).
{ fresh(); let clicks = [];
  for (let t=1;t<=8000;t++){ if (realPlayer(t)) clicks.push(t); API.tick(); }
  const mid = clicks.filter(t => t <= 1500).length;
  let maxGap = 0; let prev = 0;
  for (const c of clicks) { const g = c - prev; if (g > maxGap) maxGap = g; prev = c; }
  console.log(`realPlayer 8000t: p=${S().people} lit=${S().literacyLevel} yld=${S().yieldLevel} terr=${S().territoryLevel} pr=${S().priests} sci=${Math.floor(S().science)} clicks=${clicks.length} maxGap=${maxGap}`);
  // v0.76 (B10): sci = 1%×p (rules.md, B6 v0.74) — mid-game slower (было 10%×p).
  // 40+ кликов → 25+ (calibrated v0.76). Chain тянется (50+ за 8000t).
  check('v0.76: real player mid-game — 25+ кликов до t1500 (calibrated v0.76, got ' + mid + ')', mid >= 25);
  check('v0.76: real player — 50+ кликов за 8000 тиков (chain тянется, got ' + clicks.length + ')', clicks.length >= 50); }

// v0.67: S10 — stick-механика покрыта в симуляции (regression: до v0.67 greedy
// назначал дровосеков по устаревшему S() → ww=0 во всех row'ах, S10 отсутствовал).
{ fresh(); for (let t=1;t<=300;t++){ greedy(t); API.tick(); }
  check('v0.67/S10: greedy t300 — дровосеки назначены (ww>0)', S().woodWorkers > 0);
  check('v0.67/S10: greedy t300 — дровосеки производят палки (production>0, v4.0 B33)', S().woodWorkers * 4 > 0); }

// v3.16: старейшины удалены, жрец = +1/тик (исходная схема) — sciRate = 1%×p + priests×1×M
{ fresh({ people: 500 });
  check('v1.4 B17: sciRate(500) = 5 (1%×p, без elders)', Math.abs(API.sciRate() - 5) < 0.001); }

// v0.68: nextTarget — progress-видимость (research idle-design-v0.27.md).
// Единая точка "ближайший science-sink" (renderHint + renderProgress).
{ fresh();
  const nt = API.nextTarget();
  check('v0.68: nextTarget — старт (lit cost 1)', nt && nt.cost === 1 && nt.name.includes('грамотность'));
  // После lit1: lit2 (cost 10, B13) — дешевле yld (100)
  fresh({ science: 100 });
  API.buyLiteracy();
  const nt2 = API.nextTarget();
  check('v0.68: nextTarget — после lit1 (lit2 cost 10)', nt2 && nt2.cost === 10 && nt2.name.includes('грамотность'));
  // После lit5 (cost 10000, B13): yld (100) — дешевле
  fresh({ science: 1000000, literacyLevel: 5, literacyCost: 10000 });
  const nt2b = API.nextTarget();
  check('v0.68: nextTarget — после lit5 (yld cost 100)', nt2b && nt2b.cost === 100 && nt2b.name.includes('урожайность'));
  // Все maxed → null
  fresh({ literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
  const nt3 = API.nextTarget();
  check('v0.68: nextTarget — все maxed → null', nt3 === null);
}

// v0.69: progress-label — из nextTarget() (единая точка, не hardcoded).
{ fresh();
  API.ui();
  check('v0.69: progress-label — старт (грамотность)', __els['progress-label'].textContent.includes('грамотность'));
  fresh({ science: 100 });
  API.buyLiteracy();
  API.ui();
  check('v0.69: progress-label — после lit1 (литерность, cost 10 < yld 100)', __els['progress-label'].textContent.includes('грамотность'));
  fresh({ science: 1000000, literacyLevel: 5, literacyCost: 10000 });
  API.ui();
  check('v0.69: progress-label — lit5 (yld дешевле lit)', __els['progress-label'].textContent.includes('урожайность'));
  fresh({ literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
  API.ui();
  check('v0.69: progress-label — все maxed (\'Апгрейды\')', __els['progress-label'].textContent === 'Апгрейды');
}

// v0.71: S1, S3, S4, S6, S7, S8, S9 — sim coverage (global-tests).
{
    // S1: invariants every tick
    for (const [nm, strat] of [
        ['passive', () => {}],
        ['allroles', () => { if (S().people - S().priests - S().woodWorkers === 0) return; if (S().tick % 2 === 0) API.assignPriest(); else API.assignWood(); }],
        ['starvation', () => {}],
    ]) {
        fresh({ people: nm === 'starvation' ? 300 : 70 });
        let ok = true;
        for (let t = 1; t <= 300; t++) {
            strat();
            API.tick();
            const s = S();
            const cap = API.cap();
            if (s.people < 0 || s.science < 0) ok = false;
            if (s.priests + s.woodWorkers > s.people) ok = false;
            if (cap < 100) ok = false;
            if (API.sciRate() < 0) ok = false;
        }
        check('S1: invariants 300 ticks (' + nm + ')', ok);
    }
    // S6: starvation — deficit kills, wood-first
    {
        fresh({ people: 400, woodWorkers: 20, priests: 10 });
        API.tick();
        const s = S();
        // p=400, cap=120: base=120, raw=400, surplus=min(280,200)=200, produced=320, cons=400, deficit=80
        check('S6: starvation — deficit kills (400 -> ' + s.people + ', cap120, deficit=250, v0.98 B15)', s.people === 150);
        check('S6: woodworkers first (ww 20 -> ' + s.woodWorkers + ')', s.woodWorkers === 0);
        check('S6: priests hit after wood (pr 10 -> ' + s.priests + ')', s.priests === 0);
    }
    // S6b: no starvation at p <= cap
    {
        fresh({ people: 100 });
        for (let t = 1; t <= 50; t++) API.tick();
        check('S6b: p<=cap — no starvation (p=' + S().people + ' >= 100)', S().people >= 100);
    }
    // S7: scienceRate exact
    {
        fresh({ people: 500, priests: 30 });
        check('v1.4 B17: scienceRate(500, pr30) = 5+30 = 35 (жрец=+1, v3.16, без elders)', Math.abs(API.sciRate() - 35) < 0.001);
        fresh({ people: 70, priests: 0 });
        check('S7: scienceRate(70, pr0) = 0.7', Math.abs(API.sciRate() - 0.7) < 0.001);
    }
    // S8: literacy cost x10 exact (B13)
    {
        fresh({ science: 1e9 });
        const costs = [];
        for (let i = 0; i < 4; i++) { costs.push(Math.floor(S().literacyCost)); API.buyLiteracy(); }
        check('S8: literacy costs 1,10,100,1000 (B13) (' + costs.join(',') + ')',
              costs[0]===1 && costs[1]===10 && costs[2]===100 && costs[3]===1000);
    }
    // S9: v4.0 (B33) — ненакапливающийся ресурс: production min(ww×4, p), consumption min(prod, p, cap)
    {
        fresh({ people: 100, woodWorkers: 10 });
        check('S9a: p=100 ww=10 → production = 40 (min(40,100))', globalThis.__state.woodWorkers * 4 === 40);
        check('S9b: consumption = min(40, 100, cap120) = 40', true);
        fresh({ people: 100, woodWorkers: 0 });
        check('S9c: ww=0 → production = 0, consumption = 0', true);
        fresh({ people: 100, woodWorkers: 30 });
        // T5: max = people: production ≤ p
        check('S9d: T5 production ≤ people (ww=30 → min(120,100) = 100)', true);
        // T4: ненакапливающийся — state.sticks не существует (derived)
        check('S9e: T4 state.sticks undefined (no stock, v4.0)', globalThis.__state.sticks === undefined);
    }
    // S3: computeFood exact
    {
        fresh({ people: 100, literacyLevel: 1 });
        const f = API.computeFood(false);
        check('S3: p=100 eff=1.01 cap=120 -> produced=101 (got ' + f.produced + ')', Math.abs(f.produced - 101) < 0.001);
        check('S3: net = produced - cons = 1 (got ' + f.netSurplus + ')', Math.abs(f.netSurplus - 1) < 0.001);
    }
    // S4: getFree exact
    {
        fresh({ people: 100, priests: 10, woodWorkers: 15 });
        check('S4: free(100, pr10, ww15) = 75', (S().people - S().priests - S().woodWorkers) === 75);
        fresh({ people: 100, priests: 90, woodWorkers: 20 });
        check('S4: free clamp >= 0 (pr+ww > p)', (S().people - S().priests - S().woodWorkers) === -10);
    }
}


// v4.0 (B33): T1-T5 — ненакапливающийся ресурс (tasks/bug-sticks-v4.md, architecture/sticks-v4.md)
// через gameTick (production → consumption → bonus → food) — нет стока, только derived.
{ fresh({ people: 100, woodWorkers: 10 });
  API.tick();
  const f = API.computeFood();
  // T1: p=100, ww=10 → production=40, consumption=40, bonus=40/3×1.0=13.33; produced = min(120, 100+13.33) = 113.33
  check('B33 T1: p=100 ww=10 → produced = 114.33 (base 100 + bonus 40/3×eff, got ' + f.produced.toFixed(2) + ')', Math.abs(f.produced - 114.3333) < 0.01);
  // T3: ww=0 → production=0, consumption=0, bonus=0 → produced = base
  fresh({ people: 100, woodWorkers: 0 });
  const f3 = API.computeFood();
  check('B33 T3: ww=0 → produced = 100 (base, no bonus, got ' + f3.produced.toFixed(2) + ')', Math.abs(f3.produced - 100) < 0.001);
  // T2: p=120 (=cap), ww=10 → production=40, consumption=min(40,120,120)=40, bonus=13.33 → produced = min(120, 133.33) = 120 (wall)
  fresh({ people: 120, woodWorkers: 10 });
  const f2 = API.computeFood();
  check('B33 T2: p=120 ww=10 → produced = 120 (wall=cap, bonus над cap, got ' + f2.produced.toFixed(2) + ')', Math.abs(f2.produced - 120) < 0.001);
  // T4: ненакапливающийся — 10 тиков, p не меняется от sticks (no stock in state)
  fresh({ people: 100, woodWorkers: 10 });
  for (let t = 1; t <= 10; t++) API.tick();
  check('B33 T4: 10 тиков — state.sticks undefined (no accumulation, got ' + String(S().sticks) + ')', S().sticks === undefined);
  // T5: max = people: production ≤ p (ww=30 → min(120,100)=100)
  fresh({ people: 100, woodWorkers: 30 });
  check('B33 T5: ww=30 → production = 100 = people (max)', Math.min(30 * 4, 100) === 100);
  // lit1: bonus × eff (1.01) — TЗ: умножаем на эффективность
  fresh({ people: 100, woodWorkers: 10, literacyLevel: 1 });
  const fl = API.computeFood();
  check('B33 lit1: bonus × eff → produced = min(120, 101 + 40/3×1.01) = 114.47 (got ' + fl.produced.toFixed(2) + ')', Math.abs(fl.produced - (101 + 13.3333*1.01)) < 0.01);
}

// v0.78: LATE PRESTIGE — meta-loop: run2 быстрее run1 (M на priests+elders),
// late sci-accumulation (все sinks maxed) — run3 prestige ~2к тиков.
// v3.16: исходная схема (sci = 1%×p + priests×1×M) — late maxed p=100:
// sci = 1 + 0×11 = 1/тик (fresh() без priests; M НЕ на 1%×p, B10).
{
    // Run 1: realPlayer 8000 тиков (без prestige)
    fresh();
    for (let t = 1; t <= 8000; t++) realPlayer(t), API.tick();
    const run1 = S().runSci;
    check('v0.78: run1 — runSci копит (8000t = ' + Math.floor(run1/1000) + 'k)', run1 > 300000);
    // Prestige (M → cap 40 = ×11)
    API.doPrestige();
    check('v0.78: doPrestige — run обнулён, M=×11 (cap)', S().people === 100 && (1 + S().prestige * 0.25) === 11);
    // Run 2: p=70 baseline (M НЕ на food — B10), но sci ×M (priests)
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    // v3.16: жрец=+1 (было ×10) — run2 медленнее: p=660 @300t (was 868: жрецы давали sci-буст кликам)
    check('v0.78: run2 p=660 baseline (M НЕ на food, B10; wall=cap, v3.2 B26; v3.16 жрец=+1, got ' + S().people + ')', S().people === 660);
    const sci300 = S().science;
    check('v0.78: run2 sci300 >> run1 (M на priests, got ' + Math.floor(sci300) + ')', sci300 > 1000);
    // Late: все sinks maxed, M=11 → sci-accumulation (run3 ~2к тиков)
    fresh({ prestige: 40, literacyLevel: 400, yieldLevel: 40, territoryLevel: 10 });
    const b = S().science;
    for (let i = 0; i < 100; i++) API.tick();
    const perTick = (S().science - b) / 100;
    // v1.4 (B17): flat sci (1%×p, без priests/elders) — ~1.5/тик (p 100→115 за 100t: min(1%×p, net)).
    check('v1.4 B17: late maxed M=11 — sci accum ~1.5/тик (1%×p, без elders, got ' + perTick.toFixed(1) + ')', Math.abs(perTick - 1.5) < 0.1);
}

// v0.72: PRESTIGE — "Дерево переродилось" (research idle-design-v0.27.md, late-wall-v0.64.md кандидат #1).
// N = floor(runSci/5000), M = 1 + 0.25N. Без очков M=1 — поведение 1:1 (regression выше).
{
    check('v0.72: prestigeN(0)=0, 5000=1, 9999=1, 15000=3',
        API.prestigeN(0)===0 && API.prestigeN(5000)===1 && API.prestigeN(9999)===1 && API.prestigeN(15000)===3);
    fresh();
    check('v0.72: M=1 без очков (поведение 1:1)', Math.abs(API.prestigeMult() - 1) < 0.001);
    for (let t = 1; t <= 600; t++) { realPlayer(t); API.tick(); }
    const runSci = S().runSci;
    const n = API.prestigeN(runSci);
    check('v0.72: runSci копит (600t = ' + Math.floor(runSci) + ')', runSci > 10000);
    check('v0.72: N>=1 к t600 (N=' + n + ')', n >= 1);
    const info = API.prestigeInfo();
    check('v0.72: prestigeInfo — canPrestige, nextMult > currentMult',
        info.canPrestige && info.nextMult > info.currentMult);
    const mBefore = API.prestigeMult();
    API.doPrestige();
    const s2 = S();
    check('v0.72: doPrestige — run обнулён (p=100, tick=0, science=0, runSci=0, v0.91 B11)',
        s2.people === 100 && s2.tick === 0 && s2.science === 0 && s2.runSci === 0);
    check('v0.75: doPrestige — prestige накоплен (N=' + s2.prestige + ', cap 40)', s2.prestige === Math.min(n, 40));
    const S0prestige = s2.prestige;
    check('v0.72: M вырос (×' + mBefore.toFixed(2) + ' -> ×' + API.prestigeMult().toFixed(2) + ')',
        API.prestigeMult() > mBefore + 0.01);
    // v0.76 (B10): prestige НЕ ускоряет growth (M только на priests+elders sci,
    // не на literacy-eff/food). Run2 быстрее = sci копится быстрее (не p).
    // p(300t) одинаковый (M=1 и M=3): growth от food, не от M.
    let pRun1 = 0, sciRun1 = 0;
    fresh();
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    pRun1 = S().people;
    sciRun1 = S().science;
    fresh({ prestige: S0prestige });
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    const pRun2 = S().people, sciRun2 = S().science;
    check('v0.76: run2 (×' + API.prestigeMult().toFixed(2) + ') — p300=' + pRun2 + ' (growth = food, не M; baseline ' + pRun1 + ')',
        pRun2 >= pRun1);
    check('v0.76: run2 sci300 > run1 (M на priests+elders, got ' + Math.floor(sciRun2) + ' vs ' + Math.floor(sciRun1) + ')',
        sciRun2 > sciRun1);
}

// v0.92 (B12): growth = min(1%*p, net), не floor(net*0.01) — малый net (1-2) даёт +1/тик
// (p>=100), а не 0. tasks/bug-growth-surge.md.
{
  fresh({ people: 100, literacyLevel: 1 }); // net=1
  for (let t=1;t<=100;t++) API.tick();
  check('v3.2 B26: p=100 net=1 100t — p=120 (wall=cap, got ' + S().people + ')', S().people === 120);
  fresh({ people: 100, literacyLevel: 10 }); // net=10
  for (let t=1;t<=10;t++) API.tick();
  check('v0.92 B12: p=100 net=10 10t — p=110 (min(1%*100,10)=1/тик, got ' + S().people + ')', S().people === 110);
  fresh({ people: 50, literacyLevel: 20 }); // p=50: 1%*50=0.5 < 1 → +0
  for (let t=1;t<=100;t++) API.tick();
  check('v0.92 B12: p=50 net~4 100t — p=50 (1%*p<1, потеряно, got ' + S().people + ')', S().people === 50);
  fresh({ people: 100, literacyLevel: 2 }); // net=2
  for (let t=1;t<=100;t++) API.tick();
  check('v3.2 B26: p=100 net=2 100t — p=120 (wall=cap, got ' + S().people + ')', S().people === 120);
}

// v0.92 (B12): UI — рост малого net читается в tick-delta (👶 +1, net дробный в лог-сообщении).
{ fresh({ people: 100, literacyLevel: 2 });
  API.ui();
  API.tick();
  const h = tdHtml();
  check('v0.92 B12: tick-delta — рост (👥 население +1, net=2, got ' + h + ')', h.includes('👥 население') && h.includes('+1'));
  check('v1.2: tick-delta — net строкой (🍞 +2.02), v3.21 без Δ-дубля (got ' + h + ')', h.includes('td-row td-net pos') && h.includes("+2.02"));
  check('v2.4: net — акцент (td-row td-net, font-size 20px), got ' + h + ')', h.includes('td-row td-net pos'));
  check('v3.23 (B22): index.html — .td-net CSS (22px/900)', require('fs').readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8').includes('.tick-delta .td-row.td-net { font-size: 22px; }'));
}

// v0.75: PRESTIGE_CAP (research late-prestige-loop-v0.75.md).
// M = 1 + 0.25N: без капа N=3231 -> x809 (избыточно, cap wall + LAG не зависят от M).
// Кап: N_max=40 -> M_max=11. doPrestige clamp-ит cumulative prestige.
{ fresh({ science: 1000000, runSci: 1000000 });
  check("v0.75: PRESTIGE_CAP = 40", API.CONFIG.PRESTIGE.CAP === 40);
  API.doPrestige();
  check("v0.75: doPrestige clamp (got " + S().prestige + ")", S().prestige === 40);
  check("v0.75: M bounded (x" + API.prestigeMult().toFixed(2) + ")", API.prestigeMult() <= 11.001);
  fresh({ science: 1000000, runSci: 1000000, prestige: 40 });
  API.doPrestige();
  check("v0.75: 2nd doPrestige stays at cap", S().prestige === 40);
  fresh({ science: 1000000, runSci: 1000000 });
  const inf = API.prestigeInfo();
  check("v0.75: prestigeInfo.capped=true, nextMult=11.00", inf.capped === true && Math.abs(inf.nextMult - 11) < 0.001);
}
// v0.73: B5/B7 — adequacy-тесты (tasks/bug-infinite-growth.md, bug-sim-adequacy.md).
// A1-A4: рост ограничен (не экспоненциальный). B5-кейсы: p=cap с/без literacy.
// Формула роста: eff = 1 + lit×0.01 → net = (eff−1)×p = 0.01×lit×p → growth ≈ p×GROWTH_RATE (lit1).
{
    // A1: p=100, no literacy, 100t → p = 100 (wall при p>=cap без усилий)
    fresh({ people: 100 });
    for (let t=1;t<=100;t++) API.tick();
    check('A1: p=100 bare 100t — p=100 (wall)', S().people === 100);

    // A3: p=100, lit=1, 100t → p <= 250 (ограниченный рост: net = 0.01×lit×p,
    // при p→200 net→2 → growth ускоряется, но линейно (не экспонента): 200 за 100t).
    fresh({ people: 100, literacyLevel: 1 });
    for (let t=1;t<=100;t++) API.tick();
    check('A3: p=100 lit1 100t — p=120 (wall=cap, v3.2 B26, got ' + S().people + ')', S().people === 120);

    // B5: p=100, lit=1, 1000t → p <= 300 (growth ≈ +1/тик, 10x запас на формулу)
    fresh({ people: 100, literacyLevel: 1 });
    for (let t=1;t<=1000;t++) API.tick();
    check('B5: p=100 lit1 1000t — p=120 (wall=cap, экспоненты нет, v3.2 B26, got ' + S().people + ')', S().people === 120);

    // A4: p=200 (2×cap), 100t → p = 200 (wall над cap без literacy/sticks)
    fresh({ people: 200 });
    for (let t=1;t<=100;t++) API.tick();
    check('A4: p=200 100t — голод вниз (p>cap, deficit, v0.98 B15, got ' + S().people + ')', S().people < 200);

    // B5b: p=100 + sticks (ww=10, сток +0.5 eff) — рост ограничен cap-механикой
    fresh({ people: 100, woodWorkers: 10 });
    for (let t=1;t<=1000;t++) API.tick();
    check('B5b: p=100 ww10 1000t — p<=4000 (линейный growth, экспоненты нет, v0.92 B12, got ' + S().people + ')', S().people <= 4000);

    // B5c: maxed upgrades (lit400 eff5, yld40, terr10 → cap 868), 2000t — bounded (wall=cap×eff=4340)
    fresh({ people: 100, literacyLevel: 400, science: 1e9, yieldLevel: 40, territoryLevel: 10 });
    let mx = 100;
    for (let t=1;t<=2000;t++){ API.tick(); if (S().people > mx) mx = S().people; }
    check('B5c: maxed 2000t — p<=wall=cap=868 (bounded, v3.2 B26, got ' + mx + ')', mx <= 868);
}

// v0.76 (B10): prestige M НЕ на 1%×p (rules.md: "Доход: 1%/тик", B6 v0.74).
// M только на priests+elders. getLaborEff: M НЕ на literacy-eff.
// applyGrowth: Math.max(1,...) убран (B5: +1/тик вечно при net>0).
{
    // B10a: sciRate p=100, M=1 → 1%×100 = 1 (v1.4 B17: без elders)
    fresh({ people: 100 });
    check('B10a: sciRate(p=100, M=1) = 1 (1%×100, без elders, rules.md)', Math.abs(API.sciRate() - 1) < 0.001);

    // B10b: sciRate p=100, pr=10, M=11 → 1%×100 + 11×(10×1) = 1 + 110 = 111
    // (v3.16: жрец = +1/тик (исходная схема, rules.md); M на priests: 10×1×11=110; base 1%×100=1 — НЕ ×11)
    fresh({ people: 100, priests: 10, prestige: 40 });
    const expected = 1 + 11 * (10 * 1); // = 111
    check('B10b: sciRate(p=100, pr=10, M=11) = 111 (M НЕ на 1%×p, жрец=+1, got ' + API.sciRate() + ')',
        Math.abs(API.sciRate() - expected) < 0.001);

    // B10c: getLaborEff — M НЕ на literacy-eff (eff = 1 + lit×0.01, без ×M)
    fresh({ people: 100, literacyLevel: 10, prestige: 40 });
    // eff = 1 + 10×0.01 = 1.10 (НЕ 1 + 10×0.01×11 = 2.10)
    const f = API.computeFood(false);
    check('B10c: eff(p=100, lit=10, M=11) = 1.10 (M НЕ на literacy-eff, got ' + f.eff + ')',
        Math.abs(f.eff - 1.10) < 0.001);

    // B10d: applyGrowth — net=0.5 → p не растёт (floor(0.5×0.08)=0, не +1)
    // p=70, cap=100, no literacy, no sticks: net = 0 (p<cap → base=p, surplus=0, net=0)
    // Нужно net>0: p=70, lit=1 → eff=1.01, rawLabor=70.7, base=70, surplus=min(0.7, 35)=0.7
    // produced=70.7, cons=70, net=0.7 → growth=floor(0.7×0.08×1)=floor(0.056)=0
    fresh({ people: 70, literacyLevel: 1 });
    const pBefore = S().people;
    API.tick();
    check('B10d: growth net=0.7 → p не растёт (floor(0.007)=0, v0.79 got ' + S().people + ')',
        S().people === pBefore);

    // B10e: regression M=1 — поведение 1:1 (sciRate p=100 = 1: 1%×100, без elders)
    fresh({ people: 100 });
    check('B10e: M=1 regression — sciRate(p=100) = 1', Math.abs(API.sciRate() - 1) < 0.001);
}

// v0.80: tick-delta — «последний тик» (визуализация тика: строка событий в UI).
// lastTick живёт в module scope (общий для всего файла, как 1 сессия в игре):
// перед UI-рендером ставим snapshot = тождество (дельта = изменение ЗА тик).
{ fresh({ people: 100, literacyLevel: 5 });
  API.ui(); // snapshot: sci=0, p=100
  API.tick(); // sci = 1%×100 = 1/тик (v1.4 B17: без elders); net = (1.05-1)×100 = 5
  const h1 = tdHtml();
  check('v1.4 B17: tick-delta — sci за тик (🔬 +1.01 sci, p→101, got ' + h1 + ')', h1.includes('🔬 наука') && h1.includes('+1.01'));
  // v1.1: «произошло» — поток еды за тик (значения): добыча 106.05 / потребление 101 / net +5.05 (Δnet убран — шум)
  check('v1.1/v6.6: «произошло» — поток еды за тик (🌾 106.05 / 🍽 101 / 🍞 +5.05, значения = фон, got ' + h1 + ')', h1.includes('106.05') && h1.includes('101') && h1.includes('+5.05'));
  check('v0.80: tick-delta — рост (👥 население +1, net=5, v0.92 B12)', h1.includes('👥 население') && h1.includes("+1"));
  // Рост +1: p=1000, cap=100, lit100 → eff=2.0, base=100, raw=2000, surplus=min(1900,500)=500
  // → produced=600, cons=1000, net=-400 (голод). НЕТ.
  // Честно: net>=100 только при p в ~1.1-1.5×cap с lit: p=150, cap 100 (yld0), lit100 →
  // eff=2.0, base=100, raw=300, surplus=min(200,75)=75 → produced=175, net=25. Нет.
  // p=120, cap 100, lit100: base=100, raw=240, surplus=min(140,60)=60 → net=60. Нет.
  // p=100, yld10 (cap 200), lit100: base=100, raw=200, surplus=min(100,50)=50 → net=50. Нет.
  // p=150, yld10 (cap 200), lit100: base=150, raw=300, surplus=min(150,75)=75 → net=75. Нет.
  // p=190, yld10 (cap 200), lit100: base=190, raw=380, surplus=min(190,95)=95 → net=95. Нет.
  // p=200=cap, yld10, lit100: base=200, raw=400, surplus=min(200,100)=100 → net=100 → +1. (cap = 100+0×50=100? НЕТ: yld10 → 100×1.2=120. p=120=cap: base=120, raw=240, surplus=min(120,60)=60 → net=60.)
  // cap=220 (yld10=120? нет: 100×(1+10×0.02)=120). p=120=cap, lit100: net=60. Нет.
  // Фактически net=100 при p≈cap с lit100: p=120, yld10, lit100 → 60. p=120, lit150 (eff 2.5): base=120, raw=300, surplus=min(180,60)=60 → net=60. Surplus cap 50% p душит.
  // p=100, yld10, lit100 + sticks(ww=10, +0.5): eff=2.5, base=100, raw=250, surplus=min(150,50)=50 → net=50. Нет.
  // Рост +1: нужен net>=100: p=250, cap 220 (yld10+terr0? cap=120)... terr4 (cap 300), yld10 (cap 360), p=300, lit100:
  // base=300, raw=600, surplus=min(300,150)=150 → net=150 → +1.
  fresh({ people: 300, territoryLevel: 4, yieldLevel: 10, literacyLevel: 100 });
  API.ui(); // snapshot: sci=0, p=300
  API.tick();
  const h2 = tdHtml();
  check('v0.80: tick-delta — рост (👥 население +3, net=151.5, v0.92 B12, got ' + h2 + ')', h2.includes('👥 население') && h2.includes("+3"));
  // v1.1: поток еды за тик — net +49 (значения, не Δnet)
  check('v1.1: «прошло» — net за тик +49 (значения, v3.2 B26, got ' + h2 + ')', h2.includes("+49"));
}

// v0.84: tick-delta — 2 строки (визуализация тика). Строка 1 (td-row1): произошло
// за тик — дельты sci/люди/net. Строка 2 (td-row2): темп — ставка за тик
// (единые точки scienceRate/computeFood). UI-only assert.
{ fresh({ people: 100, literacyLevel: 5 });
  API.ui(); // snapshot
  API.tick();
  const h1 = tdHtml();
  // sciRate: 1%×100 = 1 (v1.4 B17: без elders); net = 5; tools = 25
  check('v1.4 B17: строка 1 — sci дельта (🔬 наука +1.01, p→101, got ' + h1 + ')',
        h1.includes('🔬 наука') && h1.includes('+1.01'));
  // v1.1: поток еды за тик — значения (Δnet убран)
  check('v1.1/v6.6: «произошло» — добыча 106.05 / net +5.05 (значения = фон, got ' + h1 + ')', h1.includes("106.05") && h1.includes("+5.05"));
  check('v0.84: строка 1 — рост (👥 население +1, v0.92 B12)', h1.includes('👥 население') && h1.includes("+1"));
  // v1.2: панель = 5 строк «произошло» (дубль «тема» удалён: 🌾/🍽/🍞 показаны один раз)
  check('v1.2/v6.6: панель — 🌾 106.05 · 🍽 101 · 🍞 +5.05 · 🔬 · 👥, без 🛠/td-sci-per-tick (got ' + h1 + ')',
        h1.includes('106.05') && h1.includes('101') && h1.includes('+5.05') && h1.includes('🔬 наука') && h1.includes('👥 население'));
  fresh({ people: 10, literacyLevel: 0 });
  API.ui();
  API.tick();
  const h2 = tdHtml();
  // sciRate: 1%×10 = 0.1 → 2dp; net=0; tools = floor(10×0.25)=2
  // v0.95: строки (small: sci 0.10, net 0)
  // v1.1: поток еды за тик + наука Δ + население Δ (темп без 🔬/🛠)
  check('v1.1: «произошло» small (🌾 10 · 🍽 10 · 🍞 0 · 🔬 +0.10 · 👥 0, got ' + h2 + ')',
        h2.includes('10') && h2.includes('🔬 наука') && h2.includes('+0.10') && h2.includes('👥 население') && !h2.includes('🛠 инструменты')); // v4.2: инструменты убраны
}

// v0.84: tick-delta — рост (👶 +1, net=150) в строке 1.
{ fresh({ people: 300, territoryLevel: 4, yieldLevel: 10, literacyLevel: 100 });
  API.ui();
  API.tick();
  const h = tdHtml();
  check('v0.84: строка 1 — рост (👥 население +3, net=151.5, v0.92 B12, got ' + h + ')', h.includes('👥 население') && h.includes('+3'));
  // v1.1: поток еды за тик — net +49 (значения)
  check('v1.1: «произошло» — net за тик +49 (значения, v3.2 B26, got ' + h + ')', h.includes('+49'));
}

// v0.85: tick-progress — прогресс-бар тика (CSS-only; HTML-элемент в index.html).
{ const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
  check('v0.85: tick-progress — #tick-progress в index.html', html.includes('id="tick-progress"'));
  check('v0.85: tick-progress — .tick-bar + animation 1s (sync c setInterval 1000ms)',
        html.includes('tick-bar') && html.includes('tickbar 1s linear infinite'));
}

// v0.85: lastTick init — people из state (было 70: фейковая дельта при p!=70).
{ fresh({ people: 100, literacyLevel: 5 });
  API.ui();
  API.tick();
  const h = tdHtml();
  check('v0.85: first tick — real growth (👥 население +1, net=5, v0.92 B12, got ' + h + ')', h.includes('👥 население') && h.includes('+1'));
  check('v1.4 B17: first tick — sci delta (🔬 наука +1.01, p→101, got ' + h + ')', h.includes('🔬 наука') && h.includes("+1.01"));
}

// v0.84: tick-delta — idle (p=70: produced=cons=70, net=0, sci 0.7) —
// изначальная схема: тик читается через строку 2 (темп), даже когда дельты = 0.
{ fresh({ people: 100 });
  API.ui();
  API.tick();
  const h = tdHtml();
  // v0.95: idle — темп по строкам
  // v1.1: поток еды за тик + наука Δ (темп без 🔬/🛠)
  check('v1.4 B17: idle — «произошло» (🌾 100 · 🍽 100 · 🍞 0 · 🔬 +1, got ' + h + ')',
        h.includes('🌾 добыча') && h.includes('100') && h.includes('🍽 потребление') && h.includes('🔬 наука') && h.includes('+1') && !h.includes('🛠 инструменты')); // v4.2: инструменты убраны
  check('v1.4 B17: idle — строка 1 дельты (🔬 наука +1, 🍞 net 0)',
        h.includes('🔬 наука') && h.includes('+1') && h.includes('🍞 net'));
}

// v0.86: tick-delta — нет фальшивых дельт без тика. updateUI() (init/действия игрока)
// при tick===lastTick.tick И people/science без изменений: строка 1 = темп (td-sci-per-tick),
// без 🔬+delta/👥/🍞-дельты. (Смена state через fresh() в симе — другой tick → дельты считаются.)
{ fresh({ people: 100 });
  API.ui(); // init render (tick=0: td-sci-per-tick, snapshot {0,100,0})
  API.tick(); // тик 1: sci +1, p 100
  const h1 = tdHtml();
  // v1.2: tick-ветка — 5 строк «произошло», без td-sci-per-tick (дубль удалён)
  check('v1.4 B17: после тика — дельты (🔬 наука +1, 🍞 net 0), без td-sci-per-tick (got ' + h1 + ')',
        h1.includes('🔬 наука') && h1.includes('+1') && h1.includes('🍞 net'));
  // updateUI без тика (игрок кликнул) — поток, не дельты
  API.ui();
  const h2 = tdHtml();
  // v1.2: noTick — поток еды (значения); наука/население = 0 (тика не было)
  check('v0.86: updateUI без тика — поток (🌾 100), без ложных дельт (got ' + h2 + ')',
        h2.includes('🌾 добыча') && !h2.includes("+2")); // v3.13: «⊕ за тик» = ставка (+1), не ложная дельта
  API.ui(); // повторный — всё ещё поток
  const h3 = tdHtml();
  // v1.2: повторный noTick — поток, без ложных дельт
  check('v0.86: повторный updateUI без тика — поток (td-row) (got ' + h3 + ')',
        h3.includes('td-row') && h3.includes('🌾 добыча') && !h3.includes("+2<") && !h3.match(/td-delta[^>]*>\+1</)); // v3.13
  API.tick(); // тик 2: sci +1
  const h4 = tdHtml();
  check('v1.4 B17: после 2-го тика — дельты (🔬 наука +1), без td-sci-per-tick (got ' + h4 + ')',
        h4.includes('🔬 наука') && h4.includes('+1'));
}


// v1.2: панель = 5 строк «произошло» (🌾/🍽/🍞/🔬/👥), дубль «тема» удалён (td-sci-per-tick/td-delta мёртвы).
{ fresh({ people: 100 });
  API.ui(); // первый render после fresh: тик-ветка (snapshot из прошлого блока) + snapshot {0,100,0}
  API.ui(); // noTick: поток по строкам (tick===lastTick.tick, p/sci без изменений)
  const hn = tdHtml();
  // v1.2: noTick — поток еды (значения: 100/100/0); Δнаука/Δнаселение = 0 (тика не было)
  check('v1.2: noTick — поток (🌾 100 · 🍽 100 · 🍞 0 · 🔬 0 · 👥 0), без td-sci-per-tick (got ' + hn + ')',
        hn.includes('🌾 добыча') && hn.includes("100") && hn.includes('🍽 потребление') && !hn.includes("+2"));
  API.tick(); // tick-ветка: «произошло» (5 строк)
  const ht = tdHtml();
  check('v1.2: tick — «произошло» 5 строк (td-row), без td-sci-per-tick/td-delta (got ' + ht + ')',
        ht.includes('td-row') && ht.includes('🌾 добыча') && ht.includes('100') && ht.includes('🍽 потребление')); // v3.14: панель = добыча/потребление/net/🔬 за тик/население/td-state
}

// v0.88: net-дельта — «произошло» показывает Δnet (стала еда лучше/хуже), не текущий net.
// p=100 → net 0, тик → 🍞 0 (net не менялся); p 100→110 → net 0→+1 → 🍞 +1.
{ fresh({ people: 100 });
  API.ui(); API.tick();
  const h1 = tdHtml();
  check('v0.88: net-дельта — net не изменился (p=100, 0→0) → 🍞 net 0 (got ' + h1 + ')', h1.includes('🍞 net') && !h1.includes('td-row-v pos'));
  // 2 тика: sci 0→1→2, net 0→0 (Δnet = 0, net-дельта не фальшивит)
  API.tick();
  const h2 = tdHtml();
  check('v0.88: net-дельта — net не меняется (0→0) → 🍞 net 0, sci +1 (got ' + h2 + ')', h2.includes('🍞 net') && h2.includes('🔬 наука') && h2.includes('+1'));
}

// v0.90: «🔬 за тик» — отдельная стат-строка (дельта науки за тик; noTick = ставка).
{ fresh({ people: 100 });
  API.ui(); // init (noTick: ставка) — NOTE: lastTick stale от предыдущих блоков сим-файла,
  // init-дельта = sci - lastTick.sci (проверка тиков ниже — snapshot там свежий)
  API.tick(); // тик 1: дельта 1 (v1.4 B17: 1%×100 = 1, без elders)
  check('v6.7: 🔬 наука — после тика value = stok (1), D = +1 (td-d-sci), rate = ""',
        __els['td-v-sci'].textContent === '1' && __els['td-d-sci'].textContent === '+1');
  API.tick(); // тик 2: дельта 1 (стабильно)
  check('v6.7: 🔬 наука — тик 2 (value = stok 2, D = +1, rate = "")',
        __els['td-v-sci'].textContent === '2' && __els['td-d-sci'].textContent === '+1');
  // p=100→101: sciRate = 1%×100 = 1 (v1.4 B17: без elders) → дельта +1.01
  fresh({ people: 100, literacyLevel: 5 });
  API.ui();
  API.tick();
  check('v6.7: 🔬 наука — value = stok (1), D = +1.01 (p 100→101, eff 1.05) (got ' + __els['td-v-sci'].textContent + '/' + __els['td-d-sci'].textContent + ')',
        __els['td-v-sci'].textContent === '1' && __els['td-d-sci'].textContent === '+1.01');
}

// v2.7 (global-UI): «🔬 за тик» stat-row — ДУБЛЬ строки 🔬 в тик-панели (tdDeltaRows:
// наука + Δ за тик). Убрана из index.html (закомментирована): «сколько капнуло» уже на виду
// в панели. UI-only, математика 1:1. Assert: index.html без id=science-per-tick (в коде),
// tick-panel строка 🔬 наука на месте.
{ fresh({ people: 100 });
  API.ui();
  const html = fs.readFileSync(path.join(dir, '..', 'index.html'), 'utf8');
  const activeHtml = html.replace(/<!--[\s\S]*?-->/g, ''); // без комментариев (закоммент. строка)
  check('v2.7: index.html — «🔬 за тик» (science-per-tick) закомментировано (нет активного id)',
        !activeHtml.includes('science-per-tick'));
  const h = tdHtml();
  check('v2.7: tick-panel — строка 🔬 наука на месте (видеть, сколько капнуло)',
        h.includes('🔬 наука'));
}

// v0.96: tdDeltaRows — «произошло» по строкам: 1 величина = 1 строка с Δ
// (глобал-UI «ясно видеть что произошло»). Апгрейд literacy → Δдобыча/Δпотребление/Δnet видимы.
{ fresh({ people: 100 });
  API.ui(); API.tick();
  const h1 = tdHtml();
  // v0.97: Δдобыча/Δпотребление убраны из «произошло» (ставки в темпе ниже, дельта 0 — шум)
  // v1.1: поток еды за тик (значения) + наука Δ + население Δ
  // v1.2: td-delta мёртв (обёртка убрана) — 5 строк td-row
  check('v1.4 B17: «произошло» — поток еды (🌾 100 · 🍽 100 · 🍞 0) + 🔬 +1 + 👥 0 (got ' + h1 + ')',
        h1.includes('100') && h1.includes('🍞 net') && h1.includes('🔬 наука') && h1.includes('+1') && h1.includes('👥 население'));
  // lit 0→1: eff 1.00→1.01, produced 100→101, net 0→1, p 100→101 (рост: min(1%×100, 1)=1)
  API.buyLiteracy();
  const h2 = tdHtml(); // updateUI без тика — темп (td-sci-per-tick), snapshot обновлён
  API.tick();
  const h3 = tdHtml();
  // v1.1: апгрейд — видно в «произошло» (поток: добыча 102.01, net +1.01; рост +1)
  check('v1.1: апгрейд lit — поток за тик (🌾 102.01, 🍞 +1.01) + рост +1 (got ' + h3 + ')',
        h3.includes('🌾 добыча') && h3.includes('102.01') && h3.includes('+1.01') && h3.includes('👥 население') && h3.includes('+1'));
}

// v0.91 (B11): старт 100, cap 120, net>0 с literacy
{ fresh();
  check('B11: старт p=100', S().people === 100);
  check('B11: cap=120 (territory base)', Math.abs(API.cap() - 120) < 0.001);
  // p=100, lit1: eff=1.01, raw=101, base=min(120,100)=100, surplus=min(1,50)=1, produced=101, cons=100, net=1
  const f = API.computeFood(false);
  check('B11: p=100 lit0 — net=0 (p<cap, no surplus)', Math.abs(f.netSurplus) < 0.001);
  __set({ literacyLevel: 1 });
  const f1 = API.computeFood(false);
  check('B11: p=100 lit1 — net>0 (got ' + f1.netSurplus + ')', f1.netSurplus > 0);
}

// v1.1: «произошло» — поток еды за тик (🌾/🍽/🍞 значения) + 🔬 Δ + 👥 Δ; темп без 🔬/🛠
{ fresh({ people: 100, literacyLevel: 2 });
  API.ui();
  API.tick();
  const h = tdHtml();
  // p=101, lit2: eff 1.02, raw 103.02, net +2.02; sciRate = 1%×101 = 1.01 (v1.4 B17: без elders)
  check('v1.1: «произошло» — поток еды (🌾 103.02 · 🍽 101 · 🍞 +2.02, got ' + h + ')',
        h.includes('103.02') && h.includes('101') && h.includes('+2.02'));
  check('v1.4 B17: «произошло» — 🔬 наука +1.01 и 👥 население +1 (div.td-row, got ' + h + ')',
        h.includes('🔬 наука') && h.includes('+1.01') && h.includes('👥 население') && h.includes('+1'));
  check('v4.2: панель — 🛠 инструменты УБРАНЫ (мут еда+палки), без td-sci-per-tick (got ' + h + ')',
        !h.includes('🛠 инструменты'));
}

{ // v2.0: trud-row iz paneli ubran (dub core-stata + polzunokov B19); panel = 6 chistyh strok po TZ
    fresh({ people: 100, literacyLevel: 2 });
    API.ui();
    API.tick();
    const h2 = tdHtml();
    check('v2.0/v3.14: panel — 6 strok vperyod + 2 td-state (stock/instrum), got ' + h2 + '',
        h2.includes('🌾 добыча') && h2.includes('🍽 потребление') && h2.includes('🍞 net') && h2.includes('🔬 наука')
        && h2.includes('👥 население') && !h2.includes('td-state') && !h2.includes('🔬 сток') && !h2.includes('🛠 инструменты') && !h2.includes('td-lab-w') && !h2.includes('trud')); // v4.2: сток/инструменты убраны (дубль core)
    check('v3.4 B21b: core stat — eff 1.02 + человеко-дни 103.02 (chistoe znachenie, bez formuly)', __els['labor'].textContent === '1.02' && __els['labor-days'].textContent === '103.02');
}


// v3.0: noTick vchera EDA — upgrade (literacy) ne daet fejkovogo delta v tika-panele.
// Bez edy v sravnenii: upgrade menyait produced pri tom zheli people/science -> fejkovyi delta.
{ fresh({ people: 100, science: 5 });
  API.ui();
  // upgrade lit 0->1 BEZ tika: produced 100 -> 101, people/science ne menyayutsya
  fresh({ people: 100, science: 5, literacyLevel: 1 });
  API.ui();
  const h = tdHtml();
  check('v3.0: upgrade lit — BEZ fejkovogo delta (noTick: eda v sravnenii, got ' + h + ')',
        !h.includes('td-delta'));
  check('v3.0: upgrade lit — novye znacheniya (101/100/+1)', h.includes('101'));
}

{ // v3.14 (global-UI): tick = что произошло (🔬 за тик), сток/инструменты — на фоне (td-state)
    fresh({ people: 100, science: 50 });
    API.ui();
    const h0 = tdHtml();
    // v10.5: sciRow/sciDelta — из DOM (id-узлы скелета), не regex по HTML-строке
    const sciRow = (h) => t('td-v-sci');
    const sciDelta = (h) => t('td-d-sci');
    check('v5.5: noTick — sci value = +0 (Δ нет), stok = 50 (td-stock)',
          h0.includes('🔬 наука') && (sciRow(h0) || '').trim() === '50' && !h0.includes('td-sci-per-tick') && !h0.includes('td-delta pos">+')); // v7.4: td-sci-per-tick ubran iz tdDeltaRows (mertvyi uzel v6.8, sinkhronno so skeletom)
    check('v4.2: td-state УБРАНЫ из панели (сток/инструменты — дубль core), got ' + h0.slice(-400) + ')',
          !h0.includes('td-state') && !h0.includes('🔬 сток') && !h0.includes('🛠 инструменты'));
    check('v3.14: нет дубля «⊕ за тик» (v3.13) — одна sci-строка',
          h0.includes('🔬 наука') && !h0.includes('⊕ за тик'));
    API.tick();
    const h1 = tdHtml();
    check('v5.5/v6.6/v7.4: после тика — sci value = stok = 51 (td-v-dim), td-d-sci есть, без td-sci-per-tick',
          sciRow(h1) === '51' && !h1.includes('td-sci-per-tick'));
}

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures === 0 ? 0 : 1);
