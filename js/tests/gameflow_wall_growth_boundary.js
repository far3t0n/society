// v12.394 (test-gameflow-wall-growth-boundary): applyGrowth() wall-кейсы G1-G8.
// applyGrowth (js/game.js): netSurplus<=0 → early return; growth=growthPerTick(net)=max(0,min(1%×p,net));
// growth<1 → early return; n=floor(growth); people+=n; logMsg «👶 +N (net X)».
// Покрытие: wall-поведение при cap, fractional cap, повторные тики, boundary growth=1, большие значения.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, applyGrowth, growthPerTick, log: () => log, setLog: l => { log = l; }, EPS: () => CONFIG.UI.EPSILON, CONFIG: () => CONFIG, fmtNet }');

const EPS = API.EPS();
let pass = 0, fail = 0;
function check(name, cond, detail = '') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}
function fresh(over = {}) { API.setState({ ...API.DEFAULT(), ...over }); API.setLog([]); }

// === G1: p=cap точная граница (net=100 → growth=1 → +1, p=cap → +1) ===
console.log('=== G1: p=cap точная граница ===');
{ fresh({ people: 120 }); API.applyGrowth({ netSurplus: 100 });
  check('G1a: p=120 (cap=120) net=100 → growth=1 → +1', API.state().people === 121); }
{ fresh({ people: 120 }); API.applyGrowth({ netSurplus: 1 }); // growth=min(1.2,1)=1
  check('G1b: p=120 net=1 → growth=1 → +1', API.state().people === 121); }

// === G2: p>cap через clampRoles (проверка через gameTick pipeline) ===
console.log('=== G2: p>cap через pipeline (проверка indirectly) ===');
// applyGrowth сам не clamp-ит, но gameTick → clampRoles после; здесь проверяем что applyGrowth не ломает инвариант
{ fresh({ people: 200 }); API.applyGrowth({ netSurplus: 50 });
  check('G2a: p=200 (нет cap-проверки в applyGrowth) net=50 → growth=2 → +2', API.state().people === 202); }
// В игровом pipeline: gameTick → tickFood → applyGrowth → clampRoles → people<=cap

// === G3: cap-wall при deficit (p=200, net=-50 → growth=0 early-return) ===
console.log('=== G3: deficit → early return ===');
{ fresh({ people: 200 }); API.applyGrowth({ netSurplus: -50 });
  check('G3a: net=-50 → no growth, no log', API.state().people === 200 && API.log().length === 0); }
{ fresh({ people: 120 }); API.applyGrowth({ netSurplus: -1e6 });
  check('G3b: net=-1e6 → no-op', API.state().people === 120); }

// === G4: wall после kill (p=121→kill=1→p=120, net>0 → growth=1, p=120+1) ===
console.log('=== G4: wall после kill (симуляция) ===');
// Симуляция: p=121, deficit=1 → kill=1 → p=120, затем net>0 → growth=1 → p=121
{ fresh({ people: 121 }); 
  // Симулируем kill: люди уменьшились
  API.setState({ ...API.state(), people: 120 });
  API.applyGrowth({ netSurplus: 1 });
  check('G4a: p=120 после kill, net=1 → +1 → p=121', API.state().people === 121); }

// === G5: fractional cap (cap=100.5, p=100 → growth<1 → no-op) ===
console.log('=== G5: fractional cap simulation ===');
// applyGrowth не знает о cap напрямую; но при p=100, cap=100.5 growth=min(1.005,net)
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.999 }); // growth=0.999<1
  check('G5a: p=100 net=0.999 → growth<1 → no-op (fractional cap sim)', API.state().people === 100); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 1.0 }); // growth=1
  check('G5b: p=100 net=1.0 → growth=1 → +1', API.state().people === 101); }

// === G6: повторный wall (p=cap net=100 ×3 тика → p=cap+3 без clamp) ===
console.log('=== G6: повторный wall ×3 ===');
{ fresh({ people: 120 }); 
  API.applyGrowth({ netSurplus: 100 }); // +1 → 121
  API.applyGrowth({ netSurplus: 100 }); // +1 → 122
  API.applyGrowth({ netSurplus: 100 }); // +1 → 123
  check('G6a: p=120 ×3 тика net=100 → +3 (без clamp в applyGrowth)', API.state().people === 123); }
{ fresh({ people: 200 });
  API.applyGrowth({ netSurplus: 50 }); // growth=min(2,50)=2 → +2
  API.applyGrowth({ netSurplus: 50 }); // +2 → 204
  API.applyGrowth({ netSurplus: 50 }); // +2 → 206
  check('G6b: p=200 ×3 тика net=50 → +6', API.state().people === 206); }

// === G7: boundary net=0.999 (growth<1 → no-op) ===
console.log('=== G7: boundary net=0.999 ===');
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.999 }); // growth=0.999<1
  check('G7a: p=100 net=0.999 → growth<1 → no-op', API.state().people === 100); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 1.0 }); // growth=1 → +1
  check('G7b: p=100 net=1.0 → growth=1 → +1', API.state().people === 101); }
{ fresh({ people: 100 }); API.applyGrowth({ netSurplus: 0.99 });
  check('G7c: p=100 net=0.99 → no-op', API.state().people === 100); }

// === G8: большие значения (p=1e6 net=1e15 → growth=1e4) ===
console.log('=== G8: большие значения ===');
{ fresh({ people: 1e6 }); API.applyGrowth({ netSurplus: 1e15 }); // growth=min(1e4,1e15)=1e4
  check('G8a: p=1e6 net=1e15 → growth=1e4 → +10000', API.state().people === 1.01e6); }
{ fresh({ people: 1e6 }); API.applyGrowth({ netSurplus: 5000 }); // growth=min(1e4,5000)=5000
  check('G8b: p=1e6 net=5000 → growth=5000 → +5000', API.state().people === 1005000); }
{ fresh({ people: 1e7 }); API.applyGrowth({ netSurplus: 1e8 }); // growth=min(1e5,1e8)=1e5
  check('G8c: p=1e7 net=1e8 → growth=1e5 → +100000', API.state().people === 1.01e7); }

console.log('\n=== TOTAL: ' + pass + ' PASS, ' + fail + ' FAIL ===');
process.exit(fail > 0 ? 1 : 0);
