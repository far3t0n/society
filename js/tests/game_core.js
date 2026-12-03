// test-game-core: killDeficit/applyGrowth/clampRoles — unit-тесты ядра тика (v11.50).
// CODING_RULES 4: тест на каждую функцию. Headless, eval js в одном scope (паттерн smoke.js).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(){ return { className:'' }; } };
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, killDeficit, applyGrowth, growthPerTick, clampRoles, computeFood, tickFood, DEFAULT: () => DEFAULT_STATE, log: () => log };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const food = (produced, consumption) => ({ produced, consumption, netSurplus: produced - consumption, cap: 1e9, eff: 1 });

// killDeficit: deficit = max(0, cons - floor(prod))
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 10 });
  API.killDeficit(food(90, 100)); // deficit = 100 - 90 = 10
  const s = API.state();
  check('killDeficit: deficit 10 — дровосеки первые (-10, 20→10)', s.woodWorkers === 10 && s.priests === 10 && s.people === 100); }

// killDeficit: порядок — дровосеки → жрецы → еда
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 3, priests: 5 });
  API.killDeficit(food(80, 100)); // deficit = 20: ww 3 → priests 5 → food 12
  const s = API.state();
  check('killDeficit: порядок dровосеки→жрецы→еда (ww 3→0, pr 5→0, p 100→88)', s.woodWorkers === 0 && s.priests === 0 && s.people === 88); }

// killDeficit: deficit = 0 — ничего не меняет
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 5, priests: 5 });
  API.killDeficit(food(100, 100)); // deficit = 0
  const s = API.state();
  check('killDeficit: deficit 0 — state не меняется', s.woodWorkers === 5 && s.priests === 5 && s.people === 100); }

// killDeficit: kill ≤ people (floor(cons) > p — перенаселение)
{ API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 0, priests: 0 });
  API.killDeficit(food(0, 100)); // deficit = 100, kill = min(100, 30) = 30
  const s = API.state();
  check('killDeficit: kill ≤ people (30→0, не -70)', s.people === 0 && s.woodWorkers === 0 && s.priests === 0); }

// applyGrowth: net ≤ 0 — не растёт
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(100, 100)); // net = 0
  check('applyGrowth: net 0 — не растёт', API.state().people === 100); }
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(90, 100)); // net = -10
  check('applyGrowth: net < 0 — не растёт', API.state().people === 100); }

// applyGrowth: growth < 1 — не растёт (floor)
{ API.setState({ ...API.DEFAULT(), people: 50 });
  API.applyGrowth(food(50.5, 50)); // net = 0.5, min(0.5, 0.5) = 0.5 → floor 0
  check('applyGrowth: growth 0.5 < 1 — не растёт (floor)', API.state().people === 50); }

// applyGrowth: рост = floor(min(1%×p, net))
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(200, 100)); // net = 100, min(1, 100) = 1 → +1
  check('applyGrowth: min(1%×100, 100) = 1 → +1', API.state().people === 101); }
{ API.setState({ ...API.DEFAULT(), people: 1000 });
  API.applyGrowth(food(1100, 1000)); // net = 100, min(10, 100) = 10 → +10
  check('applyGrowth: p=1000, net=100 → +10 (1%×p лимит)', API.state().people === 1010); }
{ API.setState({ ...API.DEFAULT(), people: 1000 });
  API.applyGrowth(food(1005, 1000)); // net = 5, min(10, 5) = 5 → +5
  check('applyGrowth: p=1000, net=5 → +5 (net лимит)', API.state().people === 1005); }

// clampRoles: sum > people — пропорционально
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 50 }); // sum 110
  API.clampRoles();
  const s = API.state();
  check('clampRoles: sum 110 > 100 → sum = people', s.woodWorkers + s.priests === 100 && s.woodWorkers <= 60 && s.priests <= 50); }

// clampRoles: sum ≤ people — ничего
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 40, priests: 40 }); // sum 80
  API.clampRoles();
  const s = API.state();
  check('clampRoles: sum 80 ≤ 100 — не меняется', s.woodWorkers === 40 && s.priests === 40); }

// clampRoles: floor — priests добирает остаток
{ API.setState({ ...API.DEFAULT(), people: 101, woodWorkers: 67, priests: 67 }); // sum 134, scale = 101/134 = 0.7537 → ww = floor(67×0.7537) = 50, priests = 101-50 = 51
  API.clampRoles();
  const s = API.state();
  check('clampRoles: floor(ww×scale) + priests = people', s.woodWorkers === 50 && s.priests === 51 && s.woodWorkers + s.priests === 101); }


// v11.90 (test-clamproles-boundary): границы — CODING_RULES 4
// T1: ровно = people — НЕ clamp (условие >)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 50 });
  API.clampRoles();
  const s = API.state();
  check('clampRoles T1: sum = people (100) — не меняется', s.woodWorkers === 50 && s.priests === 50); }
// T2: дробный overflow — scale, sum ≤ people
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 50.5 });
  API.clampRoles();
  const s = API.state();
  check('clampRoles T2: sum 100.5 > 100 → ww=49, priests=51, sum ≤ people', s.woodWorkers === 49 && s.priests === 51 && s.woodWorkers + s.priests === 100); }
// T3: people = 0 — все умерли, без NaN
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 50, priests: 50 });
  API.clampRoles();
  const s = API.state();
  check('clampRoles T3: people=0 → ww=0, priests=0, без NaN', s.woodWorkers === 0 && s.priests === 0 && Number.isFinite(s.woodWorkers) && Number.isFinite(s.priests)); }
// T4: priests=0, ww>people — priests остаётся 0
{ API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 60, priests: 0 });
  API.clampRoles();
  const s = API.state();
  check('clampRoles T4: priests=0, ww 60>30 → ww=30, priests=0', s.woodWorkers === 30 && s.priests === 0); }
// T5: idempotency — второй вызов no-op
{ API.setState({ ...API.DEFAULT(), people: 101, woodWorkers: 67, priests: 67 });
  API.clampRoles();
  const a = API.state();
  API.clampRoles();
  const b = API.state();
  check('clampRoles T5: idempotency x2 — no-op', a.woodWorkers === b.woodWorkers && a.priests === b.priests); }

// v11.98 (test-clamproles-scaling): scaling/floor/sum — явный блок S1-S5 (CODING_RULES 4)
// S1: scaling — обе роли масштабируются, sum === people (не ≤)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 50 }); // sum 110, scale 10/11
  API.clampRoles();
  const s = API.state();
  check('clampRoles S1: scaling 110→100 — ww=54, priests=46, sum === people', s.woodWorkers === 54 && s.priests === 46 && s.woodWorkers + s.priests === 100); }
// S2: floor bias — остаток уходит priestам (ww floor-first)
{ API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 9, priests: 9 }); // scale 10/18, ww=floor(5)=5
  API.clampRoles();
  const s = API.state();
  check('clampRoles S2: floor — ww=5, priests=5, sum 10 (остаток priestам)', s.woodWorkers === 5 && s.priests === 5 && s.woodWorkers + s.priests === 10); }
// S3: экстремальный floor — ww=2, priests=2, p=3 → ww=1, priests=2
{ API.setState({ ...API.DEFAULT(), people: 3, woodWorkers: 2, priests: 2 }); // scale 3/4, ww=floor(1.5)=1
  API.clampRoles();
  const s = API.state();
  check('clampRoles S3: p=3, ww=2, pr=2 → ww=1, priests=2, sum 3', s.woodWorkers === 1 && s.priests === 2 && s.woodWorkers + s.priests === 3); }
// S4: один из нулей — другой забирает всё (floor не даёт NaN)
{ API.setState({ ...API.DEFAULT(), people: 42, woodWorkers: 0, priests: 100 });
  API.clampRoles();
  const s = API.state();
  check('clampRoles S4: ww=0, pr=100>42 → ww=0, priests=42', s.woodWorkers === 0 && s.priests === 42); }
// S5: пропорциональность — ratio ww/(ww+pr) ≈ исходный (±1 на floor)
{ API.setState({ ...API.DEFAULT(), people: 7, woodWorkers: 4, priests: 4 }); // scale 7/8, ww=floor(3.5)=3
  API.clampRoles();
  const s = API.state();
  const ratio = s.woodWorkers / (s.woodWorkers + s.priests);
  check('clampRoles S5: ratio 3/7 ∈ [0.35, 0.55] (исх. 0.5, ±floor)', ratio >= 0.35 && ratio <= 0.55 && s.woodWorkers + s.priests === 7); }

// v11.99 (bug-growth-stale-food): tickFood — applyGrowth на FRESH food (после killDeficit)
// G1: перенаселение p>cap — kill ДО growth; fresh net = 0 (p=cap) → роста нет
{ API.setState({ ...API.DEFAULT(), people: 125, woodWorkers: 0, priests: 0 }); // cap=120
  API.tickFood();
  check('tickFood G1: p=125, cap=120 — kill 5 → p=120, fresh net=0 → роста нет', API.state().people === 120); }
// G2: fresh food после kill — growth на НОВОМ p
{ API.setState({ ...API.DEFAULT(), people: 121, woodWorkers: 0, priests: 0 }); // cap=120, deficit=1
  API.tickFood();
  check('tickFood G2: p=121 → kill 1 → p=120, fresh net=0', API.state().people === 120); }
// G3: no deficit, net=0 — state 1:1 (regression, pin, p<cap)
{ API.setState({ ...API.DEFAULT(), people: 100 }); // cap=120, produced=100, net=0
  API.tickFood();
  check('tickFood G3: p=100, net=0 — state 1:1', API.state().people === 100); }
// G4: eff=1.01 — produced=101, net=1 → +1
{ API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 1 });
  API.tickFood();
  check('tickFood G4: p=100, eff=1.01 — net=1 → +1 (p=101)', API.state().people === 101); }
// G5: invariant — people ≥ 0, finite
{ API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 2, priests: 2 });
  API.tickFood();
  const s5 = API.state();
  check('tickFood G5: people ≥ 0 и finite', s5.people >= 0 && Number.isFinite(s5.people)); }


// v12.1 (test-applygrowth-boundary): 4 граничных кейса applyGrowth
// A1: growth ровно 1 — граница `if (growth < 1) return`
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(101, 100)); // net = 1, min(1, 1) = 1 → не <1 → floor 1 → +1
  check('applyGrowth A1: growth ровно 1 — +1 (граница growth<1)', API.state().people === 101); }
// A2: net = p×rate (min берёт net); net = p×rate+0.01 — min всё равно p×rate
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(101, 100)); // net = 1.0 = 1%×100 → +1
  check('applyGrowth A2a: net = p×rate (1.0) — min=net → +1', API.state().people === 101); }
{ API.setState({ ...API.DEFAULT(), people: 100 });
  API.applyGrowth(food(101.01, 100)); // net = 1.01 → min(1, 1.01) = 1 → +1 (не 1.01)
  check('applyGrowth A2b: net = p×rate+0.01 — min=p×rate → +1', API.state().people === 101); }
// A3: рост упирается в cap (wall)
{ API.setState({ ...API.DEFAULT(), people: 119 });
  API.applyGrowth(food(120, 119)); // net = 1 → +1 → p=120 = cap
  const a3 = API.state().people;
  API.applyGrowth(food(120, 120)); // net = 0 → wall: роста нет
  check('applyGrowth A3: p=119 → +1 → 120 (cap), дальше net=0 → wall', a3 === 120 && API.state().people === 120); }
// A4: дробный growth — floor
{ API.setState({ ...API.DEFAULT(), people: 150 });
  API.applyGrowth(food(152, 150)); // net = 2, min(1.5, 2) = 1.5 → floor 1 → +1 (не 2)
  check('applyGrowth A4: дробный 1.5 → floor +1 (не 2)', API.state().people === 151); }

// killDeficit: возвращает FRESH food (v12.2: 1 computeFood за тик)
{ API.setState({ ...API.DEFAULT(), people: 130, woodWorkers: 50, priests: 0, territoryLevel: 0, yieldLevel: 0 });
  const fresh = API.killDeficit(API.computeFood());
  // kill=10 → дровосеки (ww 50→40), p=130. Fresh food — объект computeFood (cons=p=130)
  check('killDeficit: возвращает fresh food (объект computeFood после kill)',
        fresh.consumption === 130 && fresh.produced === 120 && fresh.netSurplus === -10 && 'cap' in fresh && 'eff' in fresh); }
// killDeficit: deficit=0 → возвращает входной food (без пересчёта)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
  const f = API.computeFood();
  const r = API.killDeficit(f);
  check('killDeficit: deficit=0 → возвращает тот же объект food', r === f); }


// v12.2 (test-tickfood-killorder): kill ДО growth — deficit на старом p (architecture.md)
// K1: p<cap, net>0, no deficit → growth (pin: kill-ветка не сработала)
{ API.setState({ ...API.DEFAULT(), people: 100 }); // cap=120, produced=100, net=0 → +0
  API.tickFood();
  check('K1: p=100, net=0 — no kill, no growth (p=100)', API.state().people === 100); }
// K2: p=cap, net=0 — граница (no kill: deficit = cons-floor(prod) = 120-120 = 0)
{ API.setState({ ...API.DEFAULT(), people: 120 });
  API.tickFood();
  check('K2: p=120=cap, net=0 — no kill, no growth', API.state().people === 120); }
// K3: p>cap, deficit → kill на старом p, fresh net=0 → growth=0
{ API.setState({ ...API.DEFAULT(), people: 130, woodWorkers: 0, priests: 0 }); // deficit=10
  API.tickFood();
  check('K3: p=130, cap=120 — kill 10 → p=120, fresh net=0 → growth=0', API.state().people === 120); }
// K4: deficit едет в people (ww=0, pr=0) + fresh net>0 → growth на FRESH p (v11.99/v12.2)
{ API.setState({ ...API.DEFAULT(), people: 121, woodWorkers: 0, priests: 0, literacyLevel: 100 });
  // eff=2: rawLabor=242, produced=min(120,242)=120, cons=121, deficit=1 → p=120
  // fresh: cons=120, produced=120, net=0 → growth=0 (p=cap)
  API.tickFood();
  check('K4: p=121, eff=2 — kill 1 → p=120, fresh net=0 → growth=0', API.state().people === 120); }
// K5: clampRoles — после kill priests+ww ≤ people (pin: I5)
{ API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 10, priests: 10 }); // cons=30, prod=30, deficit=0
  API.setState({ ...API.DEFAULT(), people: 30, woodWorkers: 10, priests: 10, territoryLevel: 0, yieldLevel: 0 });
  // p=30, cap=120: produced=30, cons=30, deficit=0 → no kill
  API.tickFood();
  const s5 = API.state();
  check('K5: priests+ww ≤ people после tickFood (I5)', s5.priests + s5.woodWorkers <= s5.people); }
// v12.10 (test-tickfood-killorder): K6 — KILL в tickFood (deficit>0) + clampRoles после,
// pin: kill-порядок ww→pr (B2/B3), priests+ww ≤ people. p=140, ww=50: deficit=20 → kill 20 из ww.
{ API.setState({ ...API.DEFAULT(), people: 140, woodWorkers: 50, priests: 50 });
  // cap=120: prod=120, cons=140, deficit=20 → kill 20: ww=30, pr=50, p=140
  API.tickFood();
  API.clampRoles();
  const s6 = API.state();
  check('K6: kill-порядок ww→pr — ww=30, pr=50, p=140', s6.woodWorkers === 30 && s6.priests === 50 && s6.people === 140);
  check('K6b: priests+ww ≤ people после kill+clampRoles', s6.priests + s6.woodWorkers <= s6.people); }

// v12.5 (test-growtick-boundary G6-G10): growthPerTick — формула, v0.76 floor
{
  const C = (function(){ const t = API.state(); return { GROWTH_RATE: 0.01 }; })();
  API.setState({ ...API.DEFAULT(), people: 100 });
  check('G6: growthPerTick(net=0) → 0', API.growthPerTick(0) === 0);
  check('G7: growthPerTick(net=-5) → 0 (max(0, ...))', API.growthPerTick(-5) === 0);
  check('G8: growthPerTick(net=0.4, p=100) → 0.4 (не округляется в 1)', API.growthPerTick(0.4) === 0.4);
  check('G9: growthPerTick(net=5, p=100) → min(1, 5) = 1', API.growthPerTick(5) === 1);
  API.setState({ ...API.DEFAULT(), people: 1000 });
  check('G10: growthPerTick(net=5, p=1000) → min(10, 5) = 5 (net-лимит)', API.growthPerTick(5) === 5);
}

console.log(failures === 0 ? "\nALL PASS" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
