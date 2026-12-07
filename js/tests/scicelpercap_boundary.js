// test-scicelpercap-boundary.js — CONFIG.SCI.PER_CAP edge-случаи B1-B12
// v12.278: сгенерированная таска — scienceRate() PER_CAP boundary

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ CONFIG, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, scienceRate }');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail !== undefined ? ' [' + detail + ']' : '')); }
}

// === B1-B4: CONFIG.SCI.PER_CAP базовые проверки ===

// B1: PER_CAP — number
check('B1: CONFIG.SCI.PER_CAP is number', typeof API.CONFIG.SCI.PER_CAP === 'number');

// B2: PER_CAP > 0 (positive)
check('B2: CONFIG.SCI.PER_CAP > 0', API.CONFIG.SCI.PER_CAP > 0);

// B3: PER_CAP < 1 (fractional, не integer)
check('B3: CONFIG.SCI.PER_CAP < 1', API.CONFIG.SCI.PER_CAP < 1);

// B4: PER_CAP = 0.01 (точное значение)
check('B4: CONFIG.SCI.PER_CAP === 0.01', API.CONFIG.SCI.PER_CAP === 0.01);

// === B5-B8: scienceRate() с PER_CAP edge ===

// B5: PER_CAP=0 → base=0 (не /0, не NaN)
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
  const saved = API.CONFIG.SCI.PER_CAP;
  API.CONFIG.SCI.PER_CAP = 0;
  const rate = API.scienceRate();
  check('B5: PER_CAP=0 → rate=0', rate === 0, rate);
  API.CONFIG.SCI.PER_CAP = saved; }

// B6: PER_CAP=1 → base=people×1 (integer)
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
  const saved = API.CONFIG.SCI.PER_CAP;
  API.CONFIG.SCI.PER_CAP = 1;
  const rate = API.scienceRate();
  check('B6: PER_CAP=1 → rate=100', rate === 100, rate);
  API.CONFIG.SCI.PER_CAP = saved; }

// B7: PER_CAP=0.5 → base=people×0.5 (fractional)
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
  const saved = API.CONFIG.SCI.PER_CAP;
  API.CONFIG.SCI.PER_CAP = 0.5;
  const rate = API.scienceRate();
  check('B7: PER_CAP=0.5 → rate=50', rate === 50, rate);
  API.CONFIG.SCI.PER_CAP = saved; }

// B8: PER_CAP=0.001 → base=people×0.001 (mal fraction)
{ API.setState({ ...API.DEFAULT(), people: 1000, priests: 0 });
  const saved = API.CONFIG.SCI.PER_CAP;
  API.CONFIG.SCI.PER_CAP = 0.001;
  const rate = API.scienceRate();
  check('B8: PER_CAP=0.001, p=1000 → rate=1', rate === 1, rate);
  API.CONFIG.SCI.PER_CAP = saved; }

// === B9-B12: monotonicity PER_CAP ===

// B9: PER_CAP=0.01 vs 0.02 → rate_02 > rate_01 (monotonic ↑)
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
  const saved = API.CONFIG.SCI.PER_CAP;
  
  API.CONFIG.SCI.PER_CAP = 0.01;
  const rate01 = API.scienceRate();
  
  API.CONFIG.SCI.PER_CAP = 0.02;
  const rate02 = API.scienceRate();
  
  check('B9: rate(0.02) > rate(0.01)', rate02 > rate01, rate02 + ' vs ' + rate01);
  API.CONFIG.SCI.PER_CAP = saved; }

// B10: PER_CAP=0.5 vs 1.0 → rate_10 > rate_05
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
  const saved = API.CONFIG.SCI.PER_CAP;
  
  API.CONFIG.SCI.PER_CAP = 0.5;
  const rate05 = API.scienceRate();
  
  API.CONFIG.SCI.PER_CAP = 1.0;
  const rate10 = API.scienceRate();
  
  check('B10: rate(1.0) > rate(0.5)', rate10 > rate05, rate10 + ' vs ' + rate05);
  API.CONFIG.SCI.PER_CAP = saved; }

// B11: PER_CAP=0.001 vs 0.01 → rate_01 > rate_001
{ API.setState({ ...API.DEFAULT(), people: 1000, priests: 0 });
  const saved = API.CONFIG.SCI.PER_CAP;
  
  API.CONFIG.SCI.PER_CAP = 0.001;
  const rate001 = API.scienceRate();
  
  API.CONFIG.SCI.PER_CAP = 0.01;
  const rate01 = API.scienceRate();
  
  check('B11: rate(0.01) > rate(0.001)', rate01 > rate001, rate01 + ' vs ' + rate001);
  API.CONFIG.SCI.PER_CAP = saved; }

// B12: PER_CAP=0.01 vs 0.01 → rate_01 == rate_01 (equal)
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
  const saved = API.CONFIG.SCI.PER_CAP;
  
  API.CONFIG.SCI.PER_CAP = 0.01;
  const rate1 = API.scienceRate();
  
  API.CONFIG.SCI.PER_CAP = 0.01;
  const rate2 = API.scienceRate();
  
  check('B12: rate(0.01) === rate(0.01)', rate1 === rate2, rate1 + ' vs ' + rate2);
  API.CONFIG.SCI.PER_CAP = saved; }

console.log('\n' + pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail > 0 ? 1 : 0);