// v12.298 (test-applygrowth-fractional-boundary): applyGrowth() edge-кейсы E1-E20.
// applyGrowth (js/game.js): netSurplus<=0 → early return; growth=growthPerTick(net)=max(0,min(1%×p,net));
// growth<1 → early return; n=floor(growth); people+=n; logMsg «👶 +N (net X)».
// Покрытие: дробный net (v12.179 integer-контракт), floor-границы, boundary growth=1,
// большие p (cap 1%×p), log-контракт fmtNet, idempotent/no-log ветки, чистота early-return.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, applyGrowth, growthPerTick, log: () => log, setLog: l => { log = l; }, EPS: () => CONFIG.UI.EPSILON, CONFIG: () => CONFIG, fmtNet }');

const EPS = API.EPS();
let pass = 0, fail = 0;
function check(name, cond, detail = '') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}
function fresh(over = {}) { API.setState({ ...API.DEFAULT(), ...over }); API.setLog([]); }

// === E1: early return при net<=0 (people+log не трогаются) ===
console.log('=== E1: early return net<=0 ===');
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0 });
  check('E1a: net=0 → no-op', API.state().people === 100 && API.log().length === 0); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: -0.5 });
  check('E1b: net=-0.5 → no-op', API.state().people === 100 && API.log().length === 0); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: -1e9 });
  check('E1c: net=-1e9 → no-op', API.state().people === 100); }

// === E2: дробный net — growth<1 → early return (нет роста, нет лога) ===
console.log('=== E2: growth<1 early return ===');
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.5 });
  check('E2a: p=100 net=0.5 → growth 0.5<1 → no-op', API.state().people === 100 && API.log().length === 0); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.99 });
  check('E2b: p=100 net=0.99 → growth<1 → no-op', API.state().people === 100); }
{ fresh({ people: 99 }); API.applyGrowth({ netSurplus: 0.98 }); // 1%×99=0.99<1
  check('E2c: p=99 net=0.98 → no-op', API.state().people === 99); }
{ fresh({ people: 10 }); API.applyGrowth({ netSurplus: 5 }); // 1%×10=0.1 → growth 0.1<1
  check('E2d: p=10 net=5 → growth 0.1<1 → no-op', API.state().people === 10); }

// === E3: boundary growth=1 (нет strict >: ровно 1 растит) ===
console.log('=== E3: growth=1 boundary ===');
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 1 }); // growth=min(1,1)=1
  check('E3a: p=100 net=1 → growth=1 → +1', API.state().people === 101); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.999 }); // growth=0.999<1 → no-op
  check('E3b: p=100 net=0.999 → no-op', API.state().people === 100); }
{ fresh({ people: 101 }); API.applyGrowth({ netSurplus: 1.01 }); // growth=1.01 → floor=1
  check('E3c: p=101 net=1.01 → floor(1.01)=1 → +1', API.state().people === 102); }

// === E4: floor(growth) — дробный growth округляется вниз ===
console.log('=== E4: floor semantics ===');
{ fresh({ people: 1000, territoryLevel: 10 }); API.applyGrowth({ netSurplus: 12.7 }); // cap=620, p=1000>cap → no-op
  check('E4a: p=1000 cap=620 net=12.7 → no-op (cap-wall)', API.state().people === 1000); }
{ fresh({ people: 1000, territoryLevel: 10 }); API.applyGrowth({ netSurplus: 9.99 }); // cap-wall → no-op
  check('E4b: p=1000 cap=620 net=9.99 → no-op (cap-wall)', API.state().people === 1000); }
{ fresh({ people: 500, territoryLevel: 10 }); API.applyGrowth({ netSurplus: 300 }); // cap=620, p=500<cap → +5
  check('E4c: p=500 terr=10 cap=620 net=300 → +5 (growth=min(5,300))', API.state().people === 505); }

// === E5: integer-контракт v12.179 — people остаётся ЦЕЛЫМ после любого applyGrowth ===
console.log('=== E5: integer people contract (v12.179) ===');
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 4.37 });
  check('E5a: net=4.37 дробный → people целое', Number.isInteger(API.state().people), `p=${API.state().people}`); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.5 }); API.applyGrowth({ netSurplus: 0.5 });
  check('E5b: остаток <1 НЕ копится (2×0.5 → no-op ×2)', API.state().people === 100); }
{ fresh({ people: 250, territoryLevel: 10 }); API.applyGrowth({ netSurplus: 7.9 }); // cap=620, p=250<cap, growth=min(2.5,7.9)=2.5 → floor=2
  check('E5c: p=250 terr=10 net=7.9 → growth 2.5 → floor → +2, integer', API.state().people === 252 && Number.isInteger(API.state().people)); }

// === E6: growthPerTick — единая точка формулы min(1%×p, net) ===
console.log('=== E6: growthPerTick contract ===');
{ fresh({ people: 100 });
  check('E6a: gpt(120)=1 (cap 1%×p)', Math.abs(API.growthPerTick(120) - 1) < EPS);
  check('E6b: gpt(0.4)=0.4 (min на net)', Math.abs(API.growthPerTick(0.4) - 0.4) < EPS);
  check('E6c: gpt(0)=0', API.growthPerTick(0) === 0);
  check('E6d: gpt(-5)=0 (max 0)', API.growthPerTick(-5) === 0); }
{ fresh({ people: 0 });
  check('E6e: p=0 → gpt(100)=0', API.growthPerTick(100) === 0); }
{ fresh({ people: 10000 });
  check('E6f: p=10000 → gpt(500)=100 (1%×p)', Math.abs(API.growthPerTick(500) - 100) < EPS); }

// === E7: log-контракт — лог только при росте, формат fmtNet ===
console.log('=== E7: log contract ===');
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0 });
  check('E7a: net=0 → лог не пишется', API.log().length === 0); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.5 });
  check('E7b: growth<1 → лог не пишется', API.log().length === 0); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 100 });
  check('E7c: рост → 1 запись «👶»', API.log().length === 1 && API.log()[0].includes('👶')); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 100 });
  check('E7d: формат (net X.X) через fmtNet', /\(net .+\)/.test(API.log()[0]), API.log()[0]); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 100 });
  check('E7e: +N в логе = реально добавлено', API.log()[0].includes('+1'), API.log()[0]); }
{ fresh({ people: 500, territoryLevel: 10 }); API.applyGrowth({ netSurplus: 25 }); // cap=620, p=500<cap, growth=min(5,25)=5
  check('E7f: +5 в логе (cap 1%×p, не +25)', API.log()[0].includes('+5'), API.log()[0]); }

// === E8: большие значения ===
console.log('=== E8: large values ===');
{ fresh({ people: 500, territoryLevel: 10 }); API.applyGrowth({ netSurplus: 1e6 }); // cap=620, p=500<cap, growth=min(5,1e6)=5
  check('E8a: p=500 terr=10 cap=620 net=1e6 → +5', API.state().people === 505); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 1e15 }); // growth=min(1,1e15)=1
  check('E8b: p=100 net=1e15 → cap 1 → +1', API.state().people === 101); }

// === E9: повторные вызовы — накопление, нет side-effects между вызовами ===
console.log('=== E9: repeated calls ===');
{ fresh({ people: 100 });
  API.applyGrowth({ netSurplus: 100 });
  API.applyGrowth({ netSurplus: 100 });
  API.applyGrowth({ netSurplus: 100 });
  check('E9a: 3×net=100 → +3 (по +1 каждый)', API.state().people === 103);
  check('E9b: 3 записи лога', API.log().length === 3); }
{ fresh({ people: 100 });
  API.applyGrowth({ netSurplus: 50 });  // +1 (p=101)
  API.applyGrowth({ netSurplus: 0 });   // no-op
  API.applyGrowth({ netSurplus: 200 }); // growth=min(1.01,200)=1.01 → floor=1 → +1 (p=102)
  check('E9c: mixed sequence → +2', API.state().people === 102, `p=${API.state().people}`); }

// === E10: food-объект — читается только netSurplus ===
console.log('=== E10: input shape ===');
{ fresh({ people: 100 });
  API.applyGrowth({ netSurplus: 100, produced: 999, consumption: 1 }); // лишние поля игнор
  check('E10a: лишние поля в food игнорируются', API.state().people === 101); }

console.log('---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);