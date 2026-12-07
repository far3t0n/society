// v12.267 (test-growthpertick-edge-boundary P3): growthPerTick() edge-случаи E1-E12.
// Gap: growth_boundary.js T1-T5 покрывает базовые формулы (net=0/<0/frac/rate-cap/p=0),
// но нет: точной границы rate×p=net, очень больших/малых p, subnormal, -0,非常大 net.
// E1-E12: граница min-ветки, overflow, subnormal, idempotent, не мутит state.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, growthPerTick, CONFIG, EPS: () => CONFIG.UI.EPSILON }');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail !== undefined ? ' [' + detail + ']' : '')); }
}

const RATE = API.CONFIG.FOOD.GROWTH_RATE; // 0.01

// E1: граница min-ветки: rate×p = 100×0.01 = 1, net=1 → min=1 (точное равенство)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('E1: net=1=rate×p → 1 (точное равенство)', API.growthPerTick(1) === 1); }

// E2: net чуть больше границы: net=1.0001 > 1 → min=1 (rate-ветка)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('E2: net=1.0001 > rate×p=1 → 1', Math.abs(API.growthPerTick(1.0001) - 1) < API.EPS()); }

// E3: net чуть меньше границы: net=0.9999 < 1 → min=0.9999 (net-ветка)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('E3: net=0.9999 < rate×p=1 → 0.9999', Math.abs(API.growthPerTick(0.9999) - 0.9999) < API.EPS()); }

// E4: очень большой p: p=1e6 → rate×p=1e4, net=50 → min=50 (net-ветка)
{ API.setState({ ...API.DEFAULT(), people: 1e6 });
  check('E4: p=1e6, net=50 → 50', API.growthPerTick(50) === 50); }

// E5: очень большой net: p=100, net=1e9 → min(1, 1e9)=1 (rate-ветка)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('E5: p=100, net=1e9 → 1', API.growthPerTick(1e9) === 1); }

// E6: subnormal p: p=5e-324 → rate×p=5e-326, net=0.5 → min=5e-326 (subnormal)
{ API.setState({ ...API.DEFAULT(), people: 5e-324 });
  const r = API.growthPerTick(0.5);
  check('E6: p=5e-324 → subnormal growth', r >= 0 && r < 1e-300, r); }

// E7: p=0 → 0 (даже при огромном net)
{ API.setState({ ...API.DEFAULT(), people: 0 });
  check('E7: p=0, net=1e9 → 0', API.growthPerTick(1e9) === 0); }

// E8: net=0 → 0 (при любом p)
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('E8: net=0 → 0', API.growthPerTick(0) === 0); }

// E9: net=-1e9 → 0 (max(0,...))
{ API.setState({ ...API.DEFAULT(), people: 100 });
  check('E9: net=-1e9 → 0', API.growthPerTick(-1e9) === 0); }

// E10: -0 (net) → 0
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const r = API.growthPerTick(-0);
  check('E10: net=-0 → 0', r === 0); }

// E11: idempotent ×2 (один и тот же результат)
{ API.setState({ ...API.DEFAULT(), people: 250 });
  const r1 = API.growthPerTick(30);
  const r2 = API.growthPerTick(30);
  check('E11: idempotent ×2 → same result', r1 === r2 && r1 === 2.5, r1); }

// E12: не мутирует state (p до и после)
{ API.setState({ ...API.DEFAULT(), people: 300 });
  const before = API.state().people;
  API.growthPerTick(100);
  check('E12: не мутирует state.people', API.state().people === before); }

console.log('\\n' + pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail > 0 ? 1 : 0);
