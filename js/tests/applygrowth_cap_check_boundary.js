// test-applygrowth-cap-check-boundary.js
// v12.494 (task 005): applyGrowth cap-check — population не растёт за foodCapSlots
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, applyGrowth, growthPerTick, log: () => log, setLog: l => { log = l; }, foodCapSlots, CONFIG: () => CONFIG, fmtNet }');

let pass = 0, fail = 0;
function check(name, cond, detail = '') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}
function fresh(over = {}) { 
    API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 0, ...over }); 
    API.setLog([]); 
}

// === C1: при people < cap — рост нормальный ===
console.log('=== C1: people < cap → нормальный рост ===');
{ fresh({ people: 100, territoryLevel: 0 }); // cap = 120
  check('C1a: p=100 net=5 → +1 (до cap 120)', API.applyGrowth({ netSurplus: 5 }) === undefined && API.state().people === 101); }
{ fresh({ people: 119, territoryLevel: 0 }); // cap=120, p=119, net=5 → growth=min(1.19,5)=1.19 → floor=1 → +1 → p=120
  API.applyGrowth({ netSurplus: 5 });
  check('C1b: p=119 net=5 → +1 (до cap 120)', API.state().people === 120); }
{ fresh({ people: 100, territoryLevel: 1 }); // cap=170, p=100, net=200 → growth=min(1,200)=1 → +1
  API.applyGrowth({ netSurplus: 200 });
  check('C1c: p=100 terr=1 net=200 → +1 (growth=1%×p, до cap 170)', API.state().people === 101); }

// === C2: при people >= cap — нет роста ===
console.log('=== C2: people >= cap → нет роста ===');
{ fresh({ people: 120, territoryLevel: 0 }); // cap = 120
  const before = API.state().people;
  API.applyGrowth({ netSurplus: 100 });
  check('C2a: p=120 cap=120 net=100 → no-op', API.state().people === before && API.log().length === 0); }
{ fresh({ people: 125, territoryLevel: 0 }); // cap = 120, people > cap (state повреждён?)
  API.applyGrowth({ netSurplus: 100 });
  check('C2b: p=125 cap=120 → no-op (не -5)', API.state().people === 125); }
{ fresh({ people: 200, territoryLevel: 1 }); // cap = 170
  API.applyGrowth({ netSurplus: 100 });
  check('C2c: p=200 terr=1 cap=170 → no-op', API.state().people === 200); }

// === C3: cap-check с fractional growth ===
console.log('=== C3: fractional growth + cap ===');
{ fresh({ people: 115, territoryLevel: 0 }); // cap=120, p=115, net=5 → growth=min(1.15,5)=1.15 → floor=1 → +1 → p=116
  API.applyGrowth({ netSurplus: 5 });
  check('C3a: p=115 net=5 → floor(1.15)=1 → +1', API.state().people === 116); }
{ fresh({ people: 119, territoryLevel: 0 }); // cap=120, p=119, net=100 → growth=min(1.19,100)=1.19 → floor=1 → +1 → p=120
  API.applyGrowth({ netSurplus: 100 });
  check('C3b: p=119 net=100 → floor(1.19)=1 → +1 (cap достигнут)', API.state().people === 120); }
{ fresh({ people: 119, territoryLevel: 0 }); // ещё раз → cap=120, p=120 → no-op
  API.applyGrowth({ netSurplus: 100 });
  check('C3c: p=120 (cap) → no-op', API.state().people === 120); }

// === C4: cap-clamp (если growth > cap-p) ===
console.log('=== C4: cap-clamp (growth > cap-p) ===');
{ fresh({ people: 100, territoryLevel: 1 }); // cap=170, p=100, net=100 → growth=min(1,100)=1 → +1
  API.applyGrowth({ netSurplus: 100 });
  check('C4a: p=100 terr=1 net=100 → +1 (growth=1, не +100)', API.state().people === 101); }
{ fresh({ people: 160, territoryLevel: 0 }); // cap=120, p=160 > cap → no-op
  API.applyGrowth({ netSurplus: 100 });
  check('C4b: p=160 terr=0 cap=120 → no-op', API.state().people === 160); }

// === C5: territory/yield → cap растёт ===
console.log('=== C5: territory/yield → cap растёт ===');
{ fresh({ people: 120, territoryLevel: 0 }); // cap=120 → no-op
  API.applyGrowth({ netSurplus: 100 });
  check('C5a: p=120 terr=0 cap=120 → no-op', API.state().people === 120); }
{ API.setState({ ...API.DEFAULT(), people: 120, territoryLevel: 1 }); // cap=170
  API.applyGrowth({ netSurplus: 100 });
  check('C5b: p=120 terr=1 cap=170 → +1', API.state().people === 121); }
{ fresh({ people: 120, territoryLevel: 0, yieldLevel: 5 }); // cap = 120 * (1 + 5*0.01) = 126
  API.applyGrowth({ netSurplus: 100 });
  check('C5c: p=120 terr=0 yld=5 cap=126 → +1', API.state().people === 121); }

// === C6: net<=0 → early return (до cap-check) ===
console.log('=== C6: net<=0 → early return ===');
{ fresh({ people: 100 });
  API.applyGrowth({ netSurplus: 0 });
  check('C6a: net=0 → no-op (cap-check не вызван)', API.state().people === 100 && API.log().length === 0); }
{ fresh({ people: 100 });
  API.applyGrowth({ netSurplus: -5 });
  check('C6b: net<0 → no-op', API.state().people === 100); }

// === C7: log-контракт (cap-clamp не меняет лог) ===
console.log('=== C7: log-контракт ===');
{ fresh({ people: 100 });
  API.applyGrowth({ netSurplus: 5 });
  check('C7a: лог «👶 +1»', API.log().length === 1 && API.log()[0].includes('👶')); }
{ fresh({ people: 120 });
  API.applyGrowth({ netSurplus: 100 });
  check('C7b: cap → нет лога', API.log().length === 0); }

console.log('---');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);