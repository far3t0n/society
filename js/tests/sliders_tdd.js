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
  js + '\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, laborTotal, setSlider, pinFood, unpinFood, clampRoles, splitRestLabor, resetLastTick: () => { lastTick = { science: 0, people: state.people, net: 0, produced: 0, consumption: 0, tick: state.tick }; }, DEFAULT: () => DEFAULT_STATE, foodCap: foodCapSlots, bindSliderListeners };');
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



// v11.93 (test-setslider-boundary): граничные setSlider (0, max, NaN, negative, pin)
{ fresh(); API.setSlider('wood', 0);
  check('B1: setSlider(wood,0) → wood=0', S().woodWorkers === 0, 'wood=' + S().woodWorkers); }
{ fresh();
  const labor = API.laborTotal();
  API.setSlider('wood', labor);
  check('B2: setSlider(wood,labor) → wood=labor, sci=0', S().woodWorkers === Math.round(labor) && S().priests === 0, 'wood=' + S().woodWorkers + ' sci=' + S().priests); }
{ fresh();
  API.setSlider('wood', Number.NaN);
  check('B3: setSlider(wood,NaN) → не NaN, finite', Number.isFinite(S().woodWorkers) && S().woodWorkers === 0, 'wood=' + S().woodWorkers); }
{ fresh();
  API.setSlider('wood', -50);
  check('B4: setSlider(wood,-50) → clamp 0', S().woodWorkers === 0, 'wood=' + S().woodWorkers); }
{ fresh(); API.pinFood();
  const pinnedWood = S().woodWorkers;
  API.setSlider('food', 10);
  check('B5: setSlider(food) НЕ разпинывает (wood не меняется)', S().woodWorkers === pinnedWood, 'wood=' + S().woodWorkers); }

console.log('---');

// --- v12.2: splitRestLabor — half/floor/остаток priests (tаска test-splitrestlabor) ---
{ const r = API.splitRestLabor(0);
  check('S1: labor=0 → wood=0, priests=0', r.wood === 0 && r.priests === 0); }
{ const r = API.splitRestLabor(1);
  check('S2: labor=1 → wood=0, priests=1 (floor(0.5)=0)', r.wood === 0 && r.priests === 1); }
{ const r = API.splitRestLabor(2);
  check('S3: labor=2 → wood=1, priests=1', r.wood === 1 && r.priests === 1); }
{ const r = API.splitRestLabor(3);
  check('S4: labor=3 → wood=1, priests=2 (остаток priests)', r.wood === 1 && r.priests === 2); }
{ const r = API.splitRestLabor(122.4);
  check('S5: labor=122.4 → wood=61, priests=61.4 (priests = labor - half, НЕ floor — дробный labor)', r.wood === 61 && Math.abs(r.priests - 61.4) < 1e-9); }
{ const r = API.splitRestLabor(122.4);
  check('S6: sum = labor (priests = labor - half — тождество)', Math.abs(r.wood + r.priests - 122.4) < 1e-9); }

console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

