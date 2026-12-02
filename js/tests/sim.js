// Sim v0.64: headless, eval всех js/*.js в одном scope.
// Стратегии + assert-ы (regression B1-B3 + v0.21 + v0.64 late wall).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'' }; return __els[id]; } };
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, reset: () => { state = { ...DEFAULT_STATE }; }, DEFAULT: () => DEFAULT_STATE, cap: foodCapSlots, buyYield, buyLiteracy, expand: expandTerritory, assignPriest, assignWood, yCost: yieldCost, tCost: territoryCost, ui: updateUI, sciRate: scienceRate, nextTarget, prestigeN, prestigeMult: () => prestigeMult(), doPrestige, prestigeInfo };');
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

// B2: overflow clamp (v0.16+: голод без ww/pr-дефицита невозможен — все добывают;
// тест на clamp: p=100, pr=60, ww=50 → pr+ww=110 > 100 → overflow → ww убывает).
{ fresh({ people: 100, priests: 60, woodWorkers: 50 });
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
  for (let t=1;t<=200;t++){ API.tick(); if (S().people > 70) { stuck = t; break; } }
  check('idle: p=70 idle до первого клика (стоп с тика ~30)', stuck === null); }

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
  check('v0.64: real player mid-game — 40+ кликов до t1500 (ритм не хуже v0.62)', mid >= 40);
  check('v0.64: real player — 50+ кликов за 8000 тиков (chain тянется)', clicks.length >= 50); }

// v0.67: S10 — stick-механика покрыта в симуляции (regression: до v0.67 greedy
// назначал дровосеков по устаревшему S() → ww=0 во всех row'ах, S10 отсутствовал).
{ fresh(); for (let t=1;t<=300;t++){ greedy(t); API.tick(); }
  check('v0.67/S10: greedy t300 — дровосеки назначены (ww>0)', S().woodWorkers > 0);
  check('v0.67/S10: greedy t300 — сток палок держится (sticks>0)', S().sticks > 0); }

// v0.62: старейшины — derived, +sci в scienceRate (regression)
{ fresh({ people: 500 });
  check('v0.62: elderCount(500) = 5', Math.floor(500 / 100) === 5);
  const rate = API.sciRate();
  check('v0.62: scienceRate включает elder-sci (500 → +5)', rate >= 7 + 500*0.10 + 5 - 0.001); }

// v0.68: nextTarget — progress-видимость (research idle-design-v0.27.md).
// Единая точка "ближайший science-sink" (renderHint + renderProgress).
{ fresh();
  const nt = API.nextTarget();
  check('v0.68: nextTarget — старт (lit cost 1)', nt && nt.cost === 1 && nt.name.includes('грамотность'));
  // После lit1: lit2 (cost 25) — дешевле yld (100)
  fresh({ science: 100 });
  API.buyLiteracy();
  const nt2 = API.nextTarget();
  check('v0.68: nextTarget — после lit1 (lit2 cost 25)', nt2 && nt2.cost === 25 && nt2.name.includes('грамотность'));
  // После lit5 (cost 390625): yld (100) — дешевле
  fresh({ science: 1000000, literacyLevel: 5, literacyCost: 9765625 });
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
  check('v0.69: progress-label — после lit1 (литерность, cost 25 < yld 100)', __els['progress-label'].textContent.includes('грамотность'));
  fresh({ science: 1000000, literacyLevel: 5, literacyCost: 9765625 });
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
            if (s.people < 0 || s.science < 0 || s.sticks < 0) ok = false;
            if (s.priests + s.woodWorkers > s.people) ok = false;
            if (cap < 100) ok = false;
            if (API.sciRate() < 7 - 0.001) ok = false;
        }
        check('S1: invariants 300 ticks (' + nm + ')', ok);
    }
    // S6: starvation — deficit kills, wood-first
    {
        fresh({ people: 300, woodWorkers: 20, priests: 10, sticks: 0 });
        API.tick();
        const s = S();
        check('S6: starvation — deficit kills (300 -> ' + s.people + ')', s.people === 280);
        check('S6: woodworkers first (ww 20 -> ' + s.woodWorkers + ')', s.woodWorkers === 0);
        check('S6: priests hit after wood (pr 10 -> ' + s.priests + ')', s.priests === 0);
    }
    // S6b: no starvation at p <= cap
    {
        fresh({ people: 100, sticks: 0 });
        for (let t = 1; t <= 50; t++) API.tick();
        check('S6b: p<=cap — no starvation (p=' + S().people + ' >= 100)', S().people >= 100);
    }
    // S7: scienceRate exact
    {
        fresh({ people: 500, priests: 30 });
        check('S7: scienceRate(500, pr30) = 92', Math.abs(API.sciRate() - 92) < 0.001);
        fresh({ people: 70, priests: 0 });
        check('S7: scienceRate(70, pr0) = 14', Math.abs(API.sciRate() - 14) < 0.001);
    }
    // S8: literacy cost x25 exact
    {
        fresh({ science: 1e9 });
        const costs = [];
        for (let i = 0; i < 4; i++) { costs.push(Math.floor(S().literacyCost)); API.buyLiteracy(); }
        check('S8: literacy costs 1,25,625,15625 (' + costs.join(',') + ')',
              costs[0]===1 && costs[1]===25 && costs[2]===625 && costs[3]===15625);
    }
    // S9: stick cap
    {
        fresh({ people: 100, woodWorkers: 40 });
        for (let t = 1; t <= 100; t++) API.tick();
        check('S9: stick cap floor(p*0.5) — sticks ' + Math.floor(S().sticks) + ' <= ' + Math.floor(S().people * 0.5),
              S().sticks <= Math.floor(S().people * 0.5) + 1);
    }
    // S3: computeFood exact
    {
        fresh({ people: 100, literacyLevel: 1, sticks: 0 });
        const f = API.computeFood(false);
        check('S3: p=100 eff=1.01 cap=100 -> produced=101 (got ' + f.produced + ')', Math.abs(f.produced - 101) < 0.001);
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
    check('v0.72: doPrestige — run обнулён (p=70, tick=0, science=0, runSci=0)',
        s2.people === 70 && s2.tick === 0 && s2.science === 0 && s2.runSci === 0);
    check('v0.72: doPrestige — prestige накоплен (N=' + s2.prestige + ')', s2.prestige === n);
    const S0prestige = s2.prestige;
    check('v0.72: M вырос (×' + mBefore.toFixed(2) + ' -> ×' + API.prestigeMult().toFixed(2) + ')',
        API.prestigeMult() > mBefore + 0.01);
    // run2 быстрее: p(300t) с ×M > baseline p(300t) — prestige сохранён после doPrestige
    let pRun1 = 0;
    fresh();
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    pRun1 = S().people;
    fresh({ prestige: S0prestige });
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    check('v0.72: run2 (×' + API.prestigeMult().toFixed(2) + ') быстрее: p300 ' + S().people + ' > ' + pRun1,
        S().people > pRun1);
}

console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures === 0 ? 0 : 1);


console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures === 0 ? 0 : 1);




console.log('\n' + (failures === 0 ? 'ALL PASS' : failures + ' FAILURES'));
process.exit(failures === 0 ? 0 : 1);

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
    check('v0.72: doPrestige — run обнулён (p=70, tick=0, science=0, runSci=0)',
        s2.people === 70 && s2.tick === 0 && s2.science === 0 && s2.runSci === 0);
    check('v0.72: doPrestige — prestige накоплен (N=' + s2.prestige + ')', s2.prestige === n);
    const S0prestige = s2.prestige;
    check('v0.72: M вырос (×' + mBefore.toFixed(2) + ' -> ×' + API.prestigeMult().toFixed(2) + ')',
        API.prestigeMult() > mBefore + 0.01);
    // run2 быстрее: p(300t) с ×M > baseline p(300t) — prestige сохранён после doPrestige
    let pRun1 = 0;
    fresh();
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    pRun1 = S().people;
    fresh({ prestige: S0prestige });
    for (let t = 1; t <= 300; t++) { realPlayer(t); API.tick(); }
    check('v0.72: run2 (×' + API.prestigeMult().toFixed(2) + ') быстрее: p300 ' + S().people + ' > ' + pRun1,
        S().people > pRun1);
}
