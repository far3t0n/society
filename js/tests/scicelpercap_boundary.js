// test-scicelpercap-boundary.js — v12.493 (task 004 шаг 4): CONFIG.SCI — priests-only формула.
// BASE/PER_CAP удалены (dead code). B1-B4: PRIEST_MULT. B5-B8: scienceRate priests-only. B9-B12: monotonicity.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ CONFIG, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, scienceRate }');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail !== undefined ? ' [' + detail + ']' : '')); }
}

// === B1-B4: CONFIG.SCI.PRIEST_MULT ===

// B1: PRIEST_MULT — number
check('B1: CONFIG.SCI.PRIEST_MULT is number', typeof API.CONFIG.SCI.PRIEST_MULT === 'number');

// B2: PRIEST_MULT > 0
check('B2: CONFIG.SCI.PRIEST_MULT > 0', API.CONFIG.SCI.PRIEST_MULT > 0);

// B3: PRIEST_MULT = 1 (task 004: жрецы +1 наука/тик)
check('B3: CONFIG.SCI.PRIEST_MULT === 1', API.CONFIG.SCI.PRIEST_MULT === 1);

// B4: BASE/PER_CAP удалены (dead code, CODING_RULES 11)
check('B4: SCI.BASE undefined (удалён)', API.CONFIG.SCI.BASE === undefined);
check('B4b: SCI.PER_CAP undefined (удалён)', API.CONFIG.SCI.PER_CAP === undefined);

// === B5-B8: scienceRate() priests-only ===

// B5: priests=0 → rate=0 (люди не дают науку)
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
  const rate = API.scienceRate();
  check('B5: pr=0 → rate=0 (priests-only)', rate === 0, rate); }

// B6: priests=10, M=1 → rate=10
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
  const rate = API.scienceRate();
  check('B6: pr=10 M=1 → rate=10', rate === 10, rate); }

// B7: priests=5.5 (дробный), M=1 → rate=5.5
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 5.5 });
  const rate = API.scienceRate();
  check('B7: pr=5.5 M=1 → rate=5.5', rate === 5.5, rate); }

// B8: priests=0, prestige=40 → rate=0 (M не влияет без priests)
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 0, prestige: 40 });
  const rate = API.scienceRate();
  check('B8: pr=0 pres=40 → rate=0 (M не влияет)', rate === 0, rate); }

// === B9-B12: monotonicity ===

// B9: PRIEST_MULT=1 vs 2 → rate_2 > rate_1 (monotonic ↑)
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
  const saved = API.CONFIG.SCI.PRIEST_MULT;
  
  API.CONFIG.SCI.PRIEST_MULT = 1;
  const rate1 = API.scienceRate();
  
  API.CONFIG.SCI.PRIEST_MULT = 2;
  const rate2 = API.scienceRate();
  
  check('B9: rate(MULT=2) > rate(MULT=1)', rate2 > rate1, rate2 + ' vs ' + rate1);
  API.CONFIG.SCI.PRIEST_MULT = saved; }

// B10: priests=5 vs 10 → rate_10 > rate_5
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 5 });
  const rate5 = API.scienceRate();
  
  API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
  const rate10 = API.scienceRate();
  
  check('B10: rate(pr=10) > rate(pr=5)', rate10 > rate5, rate10 + ' vs ' + rate5); }

// B11: priests=1 vs 10 → rate_10 > rate_1
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 1 });
  const rate1 = API.scienceRate();
  
  API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
  const rate10 = API.scienceRate();
  
  check('B11: rate(pr=10) > rate(pr=1)', rate10 > rate1, rate10 + ' vs ' + rate1); }

// B12: priests=10 vs 10 → rate_10 == rate_10 (equal)
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
  const rate1 = API.scienceRate();
  
  API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
  const rate2 = API.scienceRate();
  
  check('B12: rate(pr=10) === rate(pr=10)', rate1 === rate2, rate1 + ' vs ' + rate2); }

console.log('\n' + pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail > 0 ? 1 : 0);