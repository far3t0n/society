// test-foodcap-cache-invalidation: foodCapSlots() cache invalidation — task-298.
// C1-C5: resetState сбрасывает кэш, buyYield/expandTerritory обновляют, edge-кейсы.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, foodCapSlots, buyYield, expandTerritory, resetState, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON, TERR: () => CONFIG.TERR, YLD: () => CONFIG.YLD }');

const EPS = API.EPS();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// C1: resetState() сбрасывает кэш — terr/yield → 0, кэш stale
{ API.setState({ ...API.DEFAULT(), territoryLevel: 5, yieldLevel: 3 });
  API.resetState(false); // сброс с prestige=false
  const cap = API.foodCapSlots();
  const expected = API.TERR().BASE; // terr=0, yld=0 → BASE
  check('C1: resetState сбрасывает кэш → BASE', Math.abs(cap - expected) < EPS); }

// C2: buyYield() обновляет кэш — terr фикс, yield → +1
{ API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 0 });
  const cap0 = API.foodCapSlots();
  const base = API.TERR().BASE + 3 * API.TERR().STEP;
  check('C2a: terr 3, yld 0 → base', Math.abs(cap0 - base) < EPS);
  
  // buyYield: terr=3 (фикс), yield 0→1
  API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 0, science: 1000 });
  API.buyYield();
  const cap1 = API.foodCapSlots();
  const expect1 = base * (1 + 1 * API.YLD().STEP);
  check('C2b: buyYield → terr 3, yld 1', Math.abs(cap1 - expect1) < EPS); }

// C3: expandTerritory() обновляет кэш — yield фикс, terr → +1
{ API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 2, science: 1000 });
  const cap0 = API.foodCapSlots();
  const expect0 = API.TERR().BASE * (1 + 2 * API.YLD().STEP);
  check('C3a: terr 0, yld 2 → expect0', Math.abs(cap0 - expect0) < EPS);
  
  API.buyYield; // noop
  API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 2, science: 1000 });
  API.expandTerritory();
  const cap1 = API.foodCapSlots();
  const expect1 = (API.TERR().BASE + 1 * API.TERR().STEP) * (1 + 2 * API.YLD().STEP);
  check('C3b: expandTerritory → terr 1, yld 2', Math.abs(cap1 - expect1) < EPS); }

// C4: edge terr=0, yield=0 → BASE (нет деления на 0, чистый кэш)
{ API.setState({ ...API.DEFAULT(), territoryLevel: 0, yieldLevel: 0 });
  const cap = API.foodCapSlots();
  check('C4: terr=0, yld=0 → BASE', cap === API.TERR().BASE); }

// C5: terr>0, yield=0 → только terr
{ API.setState({ ...API.DEFAULT(), territoryLevel: 4, yieldLevel: 0 });
  const cap = API.foodCapSlots();
  const expect = API.TERR().BASE + 4 * API.TERR().STEP;
  check('C5: terr 4, yld 0 → terr-only', Math.abs(cap - expect) < EPS); }

console.log('---');
console.log('foodcap_cache_invalidation.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
