// Sim v0.21: headless, eval всех js/*.js в одном scope.
// Стратегии + assert-ы (regression B1-B3 + v0.21).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'' }; return __els[id]; } };
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, reset: () => { state = { ...DEFAULT_STATE }; }, DEFAULT: () => DEFAULT_STATE, cap: foodCapSlots, buyYield, buyLiteracy, expand: expandTerritory, assignPriest, assignWood, yCost: yieldCost, tCost: territoryCost, ui: updateUI };');
const API = factory(localStorage, document);
const S = () => API.state();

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
            rows.push(`t${t}: p=${s.people} cap=${Math.round(API.cap())} lit=${s.literacyLevel} terr=${s.territoryLevel} yld=${s.yieldLevel} ww=${s.woodWorkers} pr=${s.priests} sci=${Math.floor(s.science)} sticks=${Math.floor(s.sticks)}`);
    }
    return rows;
}

// Стратегии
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
// Для re-sim клик-ритма после sci-scale (v0.23): research v0.21 - LAG.
const click = (t) => {
    const s = S();
    const opts = [];
    if (s.literacyLevel < 100) opts.push([s.literacyCost, () => API.buyLiteracy()]);
    if (s.yieldLevel < 20) opts.push([API.yCost(s.yieldLevel), () => API.buyYield()]);
    if (s.territoryLevel < 10) opts.push([API.tCost(s.territoryLevel), () => API.expand()]);
    opts.sort((a,b) => a[0]-b[0]);
    for (const [c, fn] of opts) { if (S().science >= c) { fn(); return true; } }
    return false;
};

console.log('=== v0.21 sim ===');
for (const [name, fn] of [['passive',passive],['greedy',greedy],['wood10',wood10],['click',click]]) {
    console.log(`\n--- ${name} ---`);
    for (const r of sim(fn, 1200)) console.log(r);
}

// --- Assert-ы (regression) ---
console.log('\n--- checks ---');

// B1: рост при surplus. Greedy 200 тиков → p > 70.
{ fresh(); for (let t=1;t<=200;t++){ greedy(t); API.tick(); }
  check('B1: greedy t200 p>100 (рост работает)', S().people > 100); }

// B1-регрессия v0.21: рост ПРОДОЛЖАЕТСЯ при p >= cap (uncapped surplus).
{ fresh(); for (let t=1;t<=1200;t++){ greedy(t); API.tick(); }
  check('B1r: greedy t1200 p>200 (рост не останавливается на cap)', S().people > 200); }

// B3: дровосеки не дохнет при назначении.
{ fresh(); for (let i=0;i<10;i++) API.assignWood(); API.tick();
  check('B3: 10 дровосеков живут после назначения', S().woodWorkers === 10);
  for (let t=1;t<=300;t++) API.tick();
  check('B3r: дровосеки живы на t300 (p>cap, spiral смерти не запускается)', S().woodWorkers > 0); }

// B2: жрец дохнет при голоде (тест из done/bug-priest-death.md: 100 людей, 1 жрец).
{ fresh({ people: 100, priests: 1, territoryLevel: 5 });
  // cap = 200, p=100 — нет голода от cap. Голод: 100 людей, 99 на еде, 1 жрец.
  // v0.16+: ВСЕ добывают → base = min(200, 100) = 100 = consumption → deficit 0.
  // Для голода: p > cap. p=210, pr=1, cap=200 → raw=210, base=200, surplus=10, food=210 = p.
  // Всё равно нет голода. Нужен deficit: p=250, cap=200 → surplus = min(50, 75) = 50, food = 250.
  // Математика v0.16: голод невозможен при ww=0, pr=0 (raw = p всегда >= p).
  // Голод возможен ТОЛЬКО через clamp: priests+ww > people → overflow убивает.
  // Реальный B2: при p < cap и priests > 0 — голода нет (все добывают).
  // Тест: p=100, pr=1, cap=100 (terr=0, yld=0) → raw=100, base=100, surplus=0, food=100 = consumption. deficit=0.
  // Жрец НЕ дохнет — это корректно в v0.16+ (все добывают). B2 закрыт как неактуальный.
  // Альтернативный тест: голод через инструменты? Нет, инструменты не убивают.
  // Вывод: в v0.16+ голод без ww/pr-дефицита невозможен. B2 = dead code path.
  // Тест на clamp: p=100, pr=60, ww=50 → pr+ww=110 > 100 → overflow → ww убывает.
  fresh({ people: 100, priests: 60, woodWorkers: 50 });
  API.tick();
  check('B2: overflow clamp убивает дровосеков (pr+ww > p)', S().woodWorkers < 50); }

// v0.45: WALL-инвариант (research surplus-cap-wall-v0.45.md): при p >= cap net = 0.
// Деревня замирает (нет роста, нет голода) — осознанный потолок, следующий шаг = territory.
// Регрессия: если food-математика изменится так, что net > 0 при p >= cap — B3 вернётся.
{ fresh({ people: 200, woodWorkers: 10, sticks: 50 });
  const before = S().people;
  for (let t=1;t<=100;t++) API.tick();
  const f = API.computeFood(S().sticks > 0);
  check('v0.45: wall при p>=cap — net=0, рост=0 (p=200→' + S().people + ')',
        Math.abs(f.netSurplus) < 0.01 && S().people === before); }

// v0.21: палки не сгорают при p>cap (burn cap).
{ fresh(); for (let i=0;i<10;i++) API.assignWood();
  for (let t=1;t<=100;t++) API.tick();
  check('v0.21: сток палок держится при p>cap (burn cap)', S().sticks > 0); }

// idle: пассивная деревня не растёт (нет surplus без усилий)
{ fresh(); let stuck = null;
  for (let t=1;t<=300;t++){ API.tick(); const p=S().people; if (t>=30 && p===70) { stuck=t; break; } }
  check('idle: p=70 idle до первого клика (стоп с тика ~30)', stuck !== null); }

// v0.26: клик-ритм (re-sim после sci-scale v0.23). research v0.21: LAG.
// Критерий: 10 мин = 600 тиков, >= 5 кликов (нет ощущения "ждать 8 минут").
{ fresh(); const clicks = [];
  for (let t=1;t<=1200;t++){ if (click(t)) clicks.push(t); API.tick(); }
  console.log('click-rhythm: ' + clicks.map(t=>'t'+t).join(' ') + ' (n=' + clicks.length + ')');
  check('click: >=5 кликов за 600 тиков (ритм есть, LAG нет)', clicks.filter(t=>t<=600).length >= 5);
}

// v0.38: UI-regression - donut conic-gradient monoton (segment a<=b, 0..100).
// Bug: foodPercent clamp 50% + woodPercent = min(50 - food, ...) -> at p >= cap
// 2nd segment = "100% -> 50%" (reverse arc, valid only in FF, Chrome - garbage).
{ fresh({ people: 250, territoryLevel: 2, sticks: 125 }); API.ui();
  const bg = document.getElementById('donut').style.background;
  const segs = bg.match(/conic-gradient\(([^)]+)\)/)[1].split(',').map(s => s.trim());
  let mono = true, prev = 0;
  for (const seg of segs) {
      const m = seg.match(/(\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%/);
      const a = parseFloat(m[1]), b = parseFloat(m[2]);
      if (a > 100.01 || b > 100.01 || a < prev - 0.01 || b < a) mono = false;
      prev = b;
  }
  check('v0.38: donut conic-gradient monoton at p > cap (UI)', mono); }

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
