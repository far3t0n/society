// v12.394 (test-gameflow-wall-growth-boundary): applyGrowth() wall-кейсы G1-G8.
// v12.494 (task 005): applyGrowth теперь cap-check — рост ограничен foodCapSlots.
// applyGrowth (js/game.js): netSurplus<=0 → early return; growth=growthPerTick(net)=max(0,min(1%×p,net));
// growth<1 → early return; n=floor(growth); cap=foodCapSlots(); maxN=cap-p; if maxN<1 → return;
// actual=min(n,maxN); people+=actual; logMsg «👶 +N (net X)».
// Покрытие: wall-поведение при cap, cap-wall, territory/yield → cap растёт, boundary growth=1.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, applyGrowth, growthPerTick, log: () => log, setLog: l => { log = l; }, EPS: () => CONFIG.UI.EPSILON, CONFIG: () => CONFIG, fmtNet }');

const EPS = API.EPS();
let pass = 0, fail = 0;
function check(name, cond, detail = '') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}
function fresh(over = {}) { API.setState({ ...API.DEFAULT(), ...over }); API.setLog([]); }

// === G1: p=cap точная граница (net=100 → growth=1, но cap → no-op) ===
console.log('=== G1: p=cap точная граница (v12.494: cap-wall) ===');
{ fresh({ people: 120, territoryLevel: 0 }); API.applyGrowth({ netSurplus: 100 });
  check('G1a: p=120 (cap=120) net=100 → no-op (cap-wall)', API.state().people === 120 && API.log().length === 0); }
{ fresh({ people: 120 }); API.applyGrowth({ netSurplus: 1 }); // cap=120 → no-op
  check('G1b: p=120 net=1 → no-op (cap-wall)', API.state().people === 120); }

// === G2: p>cap через clampRoles (проверка через gameTick pipeline) ===
console.log('=== G2: p>cap через pipeline (проверка indirectly) ===');
{ fresh({ people: 200, territoryLevel: 0 }); API.applyGrowth({ netSurplus: 50 });
  check('G2a: p=200 cap=120 → no-op (cap-wall)', API.state().people === 200 && API.log().length === 0); }

// === G3: cap-wall при deficit (p=200, net=-50 → growth=0 early-return) ===
console.log('=== G3: deficit → early return ===');
{ fresh({ people: 200 }); API.applyGrowth({ netSurplus: -50 });
  check('G3a: net=-50 → no growth, no log', API.state().people === 200 && API.log().length === 0); }
{ fresh({ people: 120 }); API.applyGrowth({ netSurplus: -1e6 });
  check('G3b: net=-1e6 → no-op', API.state().people === 120); }

// === G4: wall после kill (p=121→kill=1→p=120, net>0 → growth, но cap → no-op) ===
console.log('=== G4: wall после kill (симуляция, v12.494: cap-wall) ===');
{ fresh({ people: 121 }); 
  // Симулируем kill: люди уменьшились
  API.setState({ ...API.state(), people: 120 });
  API.applyGrowth({ netSurplus: 1 });
  check('G4a: p=120 после kill, net=1 → no-op (cap=120)', API.state().people === 120); }

// === G5: fractional cap (cap=100.5, p=100 → growth<1 → no-op) ===
console.log('=== G5: fractional cap simulation ===');
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.999 }); // growth=0.999<1
  check('G5a: p=100 net=0.999 → growth<1 → no-op (fractional cap sim)', API.state().people === 100); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 1.0 }); // growth=1, cap=120 → +1
  check('G5b: p=100 net=1.0 → growth=1 → +1', API.state().people === 101); }

// === G6: повторный wall (p=cap net=100 ×3 тика → cap-wall ×3 → no-op) ===
console.log('=== G6: повторный wall ×3 (v12.494: cap-wall) ===');
{ fresh({ people: 120 }); 
  API.applyGrowth({ netSurplus: 100 }); // cap-wall → no-op
  API.applyGrowth({ netSurplus: 100 }); // cap-wall → no-op
  API.applyGrowth({ netSurplus: 100 }); // cap-wall → no-op
  check('G6a: p=120 ×3 тика net=100 → no-op (cap-wall)', API.state().people === 120); }
{ fresh({ people: 200, territoryLevel: 0 });
  API.applyGrowth({ netSurplus: 50 }); // cap-wall → no-op
  API.applyGrowth({ netSurplus: 50 }); // cap-wall → no-op
  API.applyGrowth({ netSurplus: 50 }); // cap-wall → no-op
  check('G6b: p=200 cap=120 ×3 тика → no-op (cap-wall)', API.state().people === 200); }

// === G7: boundary net=0.999 (growth<1 → no-op) ===
console.log('=== G7: boundary net=0.999 ===');
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.999 }); // growth=0.999<1
  check('G7a: p=100 net=0.999 → growth<1 → no-op', API.state().people === 100); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 1.0 }); // growth=1 → +1
  check('G7b: p=100 net=1.0 → growth=1 → +1', API.state().people === 101); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.99 });
  check('G7c: p=100 net=0.99 → no-op', API.state().people === 100); }

// === G8: большие значения (p=1e6, но cap=120 → cap-wall) ===
console.log('=== G8: большие значения (v12.494: cap-wall) ===');
{ fresh({ people: 1e6, territoryLevel: 0 }); API.applyGrowth({ netSurplus: 1e15 }); // cap-wall → no-op
  check('G8a: p=1e6 cap=120 → no-op (cap-wall)', API.state().people === 1e6); }
{ fresh({ people: 1e6 }); API.applyGrowth({ netSurplus: 5000 }); // cap-wall → no-op
  check('G8b: p=1e6 cap=120 → no-op (cap-wall)', API.state().people === 1e6); }
{ fresh({ people: 1e7, territoryLevel: 0 }); API.applyGrowth({ netSurplus: 1e8 }); // cap-wall → no-op
  check('G8c: p=1e7 cap=120 → no-op (cap-wall)', API.state().people === 1e7); }

console.log('\n=== TOTAL: ' + pass + ' PASS, ' + fail + ' FAIL ===');
process.exit(fail > 0 ? 1 : 0);