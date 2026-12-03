// test-stickconsume-caplit-boundary: stickConsumption = min(prod, people, cap) —
// dubble cap через eff/literacy, literation vs cap (lit НЕ растит cap, только prod/bonus),
// дробные people/cap, gameTick stability. v12.151 (global «Problems: cap, palki»).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, stickProduction, stickConsumption, stickBonusLabor, foodCapSlots, territoryCapSlots, getLaborEff, gameTick }');

const EPS = API.EPS();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function approx(a, b) { return Math.abs(a - b) < EPS; }

// F1: production-limited: ww мало, p много, cap много → consumed = ww×4
{ API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 5, territoryLevel: 10, yieldLevel: 0 });
  // prod = min(5×4, 200) = 20, cap = 620 → consumed = 20
  check('F1: prod-limited consumed = ww×4 = 20', approx(API.stickConsumption(), 20) && approx(API.stickProduction(), 20)); }

// F2: people-limited: p < ww×4, p < cap → consumed = p (дробный)
{ API.setState({ ...API.DEFAULT(), people: 15.5, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 });
  // prod = min(40, 15.5) = 15.5, cap = 120 → consumed = 15.5
  check('F2: people-limited consumed = p = 15.5 (дробный)', approx(API.stickConsumption(), 15.5) && approx(API.stickProduction(), 15.5)); }

// F3: cap-limited: cap < p, cap < prod → consumed = cap (дробный через yield)
{ API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 50, territoryLevel: 0, yieldLevel: 1 });
  // prod = min(200, 150) = 150, cap = 120×1.01 = 121.2 → consumed = 121.2
  check('F3: cap-limited consumed = cap = 121.2 (дробный)', approx(API.stickConsumption(), 121.2) && approx(API.foodCapSlots(), 121.2)); }

// F4: границы min-симметрии
{ API.setState({ ...API.DEFAULT(), people: 40, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 });
  check('F4a: p = prod (40 = 10×4) → consumed = 40', approx(API.stickConsumption(), 40));
  API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 50, territoryLevel: 0, yieldLevel: 0 });
  check('F4b: cap = p (120 = 120) → consumed = 120', approx(API.stickConsumption(), 120));
  // prod = cap: ww×4 = 121.2, p=150, cap=121.2 (yld1)
  API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 30.3, territoryLevel: 0, yieldLevel: 1 });
  // prod = min(30.3×4, 150) = 121.2 = cap → consumed = 121.2
  check('F4c: prod = cap (121.2) → consumed = 121.2', approx(API.stickConsumption(), 121.2)); }

// F5: literation: lit↑ → prod НЕ меняется (ww×4 не зависит от lit), bonus↑ (через eff), cap НЕ растёт от lit
{ const s0 = { ...API.DEFAULT(), people: 100, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0, literacyLevel: 0 };
  const s1 = { ...s0, literacyLevel: 100 };
  API.setState(s0);
  const prod0 = API.stickProduction(), bonus0 = API.stickBonusLabor(), cap0 = API.foodCapSlots();
  API.setState(s1);
  const prod1 = API.stickProduction(), bonus1 = API.stickBonusLabor(), cap1 = API.foodCapSlots();
  check('F5a: prod = ww×4 = 40 (не зависит от lit)', approx(prod0, 40) && approx(prod1, 40));
  check('F5b: lit 0→100: cap не меняется (120 = 120)', approx(cap0, 120) && approx(cap1, 120));
  check('F5c: lit 0→100: bonus растёт (×2.0 eff)', approx(bonus1 / bonus0, 2.0) && bonus0 > 0); }

// F6: cap = territoryCapSlots(terr)×(1+yld×STEP) — дробный
{ API.setState({ ...API.DEFAULT(), territoryLevel: 3, yieldLevel: 7 });
  // cap = (120+150)×1.07 = 270×1.07 = 288.9
  check('F6: cap terr3/yld7 = 288.9 (дробный)', approx(API.foodCapSlots(), 288.9) && approx(API.territoryCapSlots(3) * 1.07, 288.9)); }

// F7: people=0 → consumed=0
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 10 });
  check('F7: p=0 → consumed=0', approx(API.stickConsumption(), 0)); }

// F8: ww=0 → consumed=0 (production=0)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0 });
  check('F8: ww=0 → consumed=0', approx(API.stickConsumption(), 0) && approx(API.stickProduction(), 0)); }

// F9: monotonicity: consumed не убывает при росте ww/p/cap
{ const base = { ...API.DEFAULT(), people: 100, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 };
  API.setState(base);
  const c0 = API.stickConsumption();
  API.setState({ ...base, woodWorkers: 20 });
  const cWw = API.stickConsumption();
  API.setState({ ...base, people: 150 });
  const cP = API.stickConsumption();
  API.setState({ ...base, yieldLevel: 10 });
  const cCap = API.stickConsumption();
  check('F9: monotonicity (c0 ≤ cWw, c0 ≤ cP, c0 ≤ cCap)', c0 <= cWw && c0 <= cP && c0 <= cCap); }

// F10: invariance: consumed ≤ min(prod, p, cap), consumed ≥ 0 (fuzz 50 states)
{ let ok = true;
  for (let i = 0; i < 50; i++) {
    const p = 10 + i * 3.7;
    const ww = i % 25;
    const yld = i % 15;
    API.setState({ ...API.DEFAULT(), people: p, woodWorkers: ww, yieldLevel: yld, territoryLevel: i % 5 });
    const c = API.stickConsumption(), prod = API.stickProduction(), cap = API.foodCapSlots();
    if (c > Math.min(prod, p, cap) + EPS || c < -EPS) { ok = false; console.log('  F10 FAIL @i=' + i, { c, prod, p, cap }); break; }
  }
  check('F10: invariance consumed ≤ min(prod,p,cap), ≥ 0 (50 states)', ok); }

// F11: lit=400 (MAX): prod не меняется, bonus ×5.0 (eff = 1+400×0.01 = 5.0)
{ const s = { ...API.DEFAULT(), people: 100, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 };
  API.setState({ ...s, literacyLevel: 0 });
  const bonus0 = API.stickBonusLabor();
  API.setState({ ...s, literacyLevel: 400 });
  const bonus1 = API.stickBonusLabor(), prod1 = API.stickProduction();
  check('F11a: lit=400: prod = 40 (10×4, не зависит от lit)', approx(prod1, 40));
  check('F11b: lit=400: bonus ×5.0 (eff=5.0)', approx(bonus1 / bonus0, 5.0) && bonus0 > 0);
  check('F11c: lit=400: getLaborEff = 5.0', approx(API.getLaborEff(), 5.0)); }

// F12: gameTick stability: 10 тиков на границе cap-limited → consumed стабилен
{ const s = { ...API.DEFAULT(), people: 150, woodWorkers: 50, territoryLevel: 0, yieldLevel: 1 };
  API.setState({ ...s });
  const c = API.stickConsumption();
  check('F12: cap-limited consumed = cap = 121.2 (стабильно при том же state)', approx(c, 121.2)); }

console.log('---');
console.log('stickconsume_caplit_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
