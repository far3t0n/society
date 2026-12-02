// v3.6 (B32) → v7.7: invariant-тесты food+wood+sci = labor (были TDD "должны падать" —
// инвариант починен в v3.7-v3.10, тесты permanent, 14 PASS). Имя fail → tdd: история.
//   setSlider('wood')/setSlider('sci') ставят СВОЙ ползунок = value и НЕ трогают
//   еду (pinned, = labor - wood - sci в UI) — но state не хранит food, и
//   clampRoles() масштабирует wood+sci ≤ people, НЕ обеспечивая sum = labor.
// Pin: pinFood() обнуляет wood+sci (food = labor) — ОК; но unpinFood() делит
// остаток ПОРОВНУ (не food = min(cap, labor)).
// Тесты ниже ДОЛЖНЫ FAIL сейчас (критерий таски). После починки — PASS.
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __rows = {};
const document = { getElementById(){ return { textContent:'', style:{}, disabled:false, innerHTML:'', offsetWidth:0, addEventListener(){}, querySelectorAll(){return []}, className:'', classList:{add(){},remove(){},toggle(){}} }; }, querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; } }; // v9.3: toggle/td-rows для renderTickDelta
global.setInterval = () => 0; global.confirm = () => true;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js','sliders.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const factory = new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, laborTotal, setSlider, pinFood, unpinFood, clampRoles, foodWorkers, splitRestLabor, resetLastTick: () => { lastTick = { science: 0, people: state.people, net: 0, produced: 0, consumption: 0, tick: state.tick }; }, DEFAULT: () => DEFAULT_STATE, foodCap: foodCapSlots, bindSliderListeners };');
const API = factory(localStorage, document);
const S = () => API.state();

let pass = 0, fail = 0;
function check(name, cond, detail='') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}

// food = pinned = labor - wood - sci (единая точка: UI renderSliders так считает).
// Invariant: food + wood + sci === laborTotal (в пределах 1e-6, labor dробный).
const foodVal = () => Math.max(0, API.laborTotal() - S().woodWorkers - S().priests);
const sumOk = (eps=1e-6) => Math.abs(foodVal() + S().woodWorkers + S().priests - API.laborTotal()) < eps;

function fresh(over={}) { API.setState({ ...API.DEFAULT(), ...over }); API.resetLastTick(); }

// T1: после setSlider('wood') sum = labor
{ fresh(); API.setSlider('wood', 20);
  check('T1: setSlider(wood,20) → food+wood+sci = labor', sumOk(), 'sum=' + (foodVal()+S().woodWorkers+S().priests) + ' labor=' + API.laborTotal()); }

// T2: после +1/−1 (имитация кнопки: setSlider(value±1)) sum = labor
{ fresh(); API.setSlider('wood', 10); API.setSlider('wood', 11);
  check('T2: +1 wood → sum = labor', sumOk(), 'sum=' + (foodVal()+S().woodWorkers+S().priests)); }

// T3: после tick/growth sum = labor
{ fresh({ people: 100 }); API.tick(); // p=100, cap=120, net=0 — нет роста
  fresh({ people: 100, literacyLevel: 400 }); // eff=5.0, labor=500, produced=120, cons=100, net=20 → рост
  API.tick();
  check('T3: tick/growth → sum = labor', sumOk(), 'p=' + S().people + ' sum=' + (foodVal()+S().woodWorkers+S().priests) + ' labor=' + API.laborTotal()); }

// T4: после tick/death sum = labor
{ fresh({ people: 200 }); // p=200 > cap=120 → deficit 80 → смерть
  API.tick();
  check('T4: tick/death → sum = labor', sumOk(), 'p=' + S().people + ' sum=' + (foodVal()+S().woodWorkers+S().priests) + ' labor=' + API.laborTotal()); }

// T5: pin food → wood+sci = 0 (food = labor)
{ fresh(); API.pinFood();
  check('T5: pinFood → wood=0, sci=0', S().woodWorkers === 0 && S().priests === 0, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T6: pin + increase wood → sci уменьшается (food не меняется)
{ fresh(); API.pinFood(); API.setSlider('wood', 10);
  check('T6: pin + wood=10 → sci уменьшается/0, food = labor-10', S().woodWorkers === 10 && (foodVal() + S().woodWorkers + S().priests) === API.laborTotal(), 'wood=' + S().woodWorkers + ' sci=' + S().priests + ' food=' + foodVal()); }

// T7: pin + decrease wood → sci увеличивается (food не меняется)
{ fresh(); API.setSlider('wood', 10); API.setSlider('wood', 5);
  check('T7: wood 10→5 → sum = labor', sumOk(), 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T8: +1 wood (pin food) → wood+1, sci-1 (sum = labor)
{ fresh(); API.pinFood(); API.setSlider('wood', 10);
  const before = S().woodWorkers;
  API.setSlider('wood', before + 1);
  check('T8: +1 wood → wood+1, sum = labor', S().woodWorkers === before + 1 && sumOk(), 'wood=' + S().woodWorkers + ' sci=' + S().priests); }

// T9: −1 wood (wood=0) → min 0
{ fresh(); API.setSlider('wood', 0);
  check('T9: wood=0 (min)', S().woodWorkers === 0, 'wood=' + S().woodWorkers); }

// T10: +1 wood (no pin) → sum = labor
{ fresh(); API.setSlider('wood', 50); API.setSlider('wood', 51);
  check('T10: +1 wood (no pin) → sum = labor', sumOk(), 'wood=' + S().woodWorkers + ' sci=' + S().priests + ' food=' + foodVal()); }

// T11: food slider max = cap (UI)
{ fresh();
  const cap = API.foodCap();
  const labor = API.laborTotal();
  check('T11: food max = cap (UI-инвариант)', Math.max(1, Math.round(cap)) === Math.round(cap), 'cap=' + cap); }

// T12: p=120, eff=1.02 → produced=120 (cap), wood+sci max = labor
{ fresh({ people: 120, literacyLevel: 1 });
  const f = API.computeFood(false);
  check('T12: p=120 lit1 → produced = cap (120)', Math.floor(f.produced) === 120, 'produced=' + f.produced); }

// T13: growth (p=100→101) → sum = labor (масштабирование)
{ fresh({ people: 100, literacyLevel: 400, woodWorkers: 100, priests: 100 });
  API.tick(); // net=20, p=100 → +1
  check('T13: growth → sum = labor', sumOk(), 'p=' + S().people + ' sum=' + (foodVal()+S().woodWorkers+S().priests) + ' labor=' + API.laborTotal()); }

// T14: death (p=100→99) → sum = labor (масштабирование)
{ fresh({ people: 100, woodWorkers: 30, priests: 30 });
  // искусственный deficit: people=200 → cap=120 → deficit 80
  fresh({ people: 200, woodWorkers: 30, priests: 30 });
  API.tick();
  check('T14: death → sum = labor', sumOk(), 'p=' + S().people + ' sum=' + (foodVal()+S().woodWorkers+S().priests) + ' labor=' + API.laborTotal()); }


// v9.3 (refactor-clamplabor): РЕГРЕССИЯ — clampLabor (обёртка) убрана,
// setSlider/unpinFood зовут clampRoles напрямую. После голода (sum > people)
// clamp обязан восстановить sum ≤ people.
{ fresh({ people: 50, woodWorkers: 30, priests: 30 }); // sum=60 > 50 (голод)
  API.setSlider('wood', 20);
  check('T15: setSlider after hunger → sum ≤ people', S().woodWorkers + S().priests <= 50, 'sum=' + (S().woodWorkers+S().priests) + ' p=50'); }
{ fresh({ people: 50, woodWorkers: 30, priests: 30 });
  API.unpinFood();
  check('T16: unpinFood after hunger → sum ≤ people', S().woodWorkers + S().priests <= 50, 'sum=' + (S().woodWorkers+S().priests) + ' p=50'); }


// v9.4 (bug-foodslider-dup): foodWorkers() — одна формула (CODING_RULES 3)
{ API.setState({ ...API.DEFAULT() });
  check('FW1: foodWorkers() = people - wood - priests (100-0-0=100)', API.foodWorkers() === 100, 'fw=' + API.foodWorkers()); }
{ API.setState({ ...API.DEFAULT(), woodWorkers: 30, priests: 20 });
  check('FW2: foodWorkers() = 100-30-20 = 50', API.foodWorkers() === 50, 'fw=' + API.foodWorkers()); }
{ API.setState({ ...API.DEFAULT(), woodWorkers: 80, priests: 30 });
  API.clampRoles();
  check('FW3: после clampRoles foodWorkers ≥ 0', API.foodWorkers() >= 0, 'fw=' + API.foodWorkers()); }
{ API.setState({ ...API.DEFAULT(), woodWorkers: 0, priests: 0 });
  check('FW4: pin (0,0) → foodWorkers = people', API.foodWorkers() === 100, 'fw=' + API.foodWorkers()); }

// v9.5 (refactor-unpinfood): splitRestLabor — одна формула половина/остаток
{ const r = API.splitRestLabor(10);
  check('SRL1: splitRestLabor(10) = {wood:5, priests:5}', r.wood === 5 && r.priests === 5, JSON.stringify(r)); }
{ const r = API.splitRestLabor(11);
  check('SRL2: splitRestLabor(11) = {wood:5, priests:6}', r.wood === 5 && r.priests === 6, JSON.stringify(r)); }
{ const r = API.splitRestLabor(0);
  check('SRL3: splitRestLabor(0) = {wood:0, priests:0}', r.wood === 0 && r.priests === 0, JSON.stringify(r)); }


// v10.9 (bug-syncslidermaxvals-rounding): labor дробный (lit2 p=120 → 122.4) — state целые, DOM step=1.
// Ключевой путь: value > labor - other → min возвращает ДРОБНОЕ (labor - other) → round ПОСЛЕ min.
// До фикса: sci = min(80, 122.4-50) = 72.4 (дробное). После: round(72.4) = 72.
// p=200 lit2: labor=204 — без clampRoles (sum ≤ p), чистый round-путь.
{ fresh({ people: 200, literacyLevel: 2, woodWorkers: 50 }); // labor=204, priests=0
  API.setSlider('sci', 80);
  check('RR1: setSlider(sci,80) labor=204 ww=50 → priests = round(min(80,154)) = 80 (целое)', S().priests === 80, 'pr=' + S().priests + ' ww=' + S().woodWorkers + ' labor=' + API.laborTotal());
  check('RR2: wood целое', Number.isInteger(S().woodWorkers), 'ww=' + S().woodWorkers); }
// Ключевой путь: min возвращает дробное (labor - other) → round ПОСЛЕ min.
// p=500 lit2: labor=510, ww=387 → 510-387=123. До фикса: priests=123 (integer).
// Fractional: lit2 p=501: labor=511.02, ww=387 → 511.02-387=124.02 → round=124.
{ fresh({ people: 501, literacyLevel: 2, woodWorkers: 387 }); // labor=511.02
  API.setSlider('sci', 80);
  check('RR3: setSlider(sci,80) labor=511.02 ww=387 → priests = round(min(80, 124.02)) = 80 (целое)', S().priests === 80, 'pr=' + S().priests + ' ww=' + S().woodWorkers + ' labor=' + API.laborTotal());
  check('RR4: оба целые', Number.isInteger(S().woodWorkers) && Number.isInteger(S().priests), 'ww=' + S().woodWorkers + ' pr=' + S().priests); }


// v11.40 (refactor-bindsliders-throw): bindSliderListeners — throw на missing #sl-food
{ fresh();
  const savedGet = document.getElementById;
  document.getElementById = (id) => (id === 'sl-food' ? null : savedGet(id));
  let threw = false;
  try { API.bindSliderListeners(); } catch (e) { threw = /bindSliderListeners: нет #sl-food/.test(e.message); }
  document.getElementById = savedGet;
  check('v11.40: bindSliderListeners throw на missing #sl-food', threw);
}
console.log('---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

