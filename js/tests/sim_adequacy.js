// test-sim-adequacy: A1-A5 (tasks/bug-sim-adequacy.md, B7) — симуляции ловят АДЕКВАТНОСТЬ,
// не только формулы: люди не растут бесконечно, наука = 1%/тик (из config, не хардкод), wall стабилен.
// A1/A3/A4/A5 — на уровне gameTick (полный pipeline), фабрика sim_env.js (как sim.js).
// A2 — scienceRate прямым makeAPI (паттерн sci_rate_boundary.js: scienceRate не в sim_env API).
// Факт v12.126: A3/A4 в формулировке B7 (p≤110, p=200→200) НЕВЕРНЫ:
//   A3: lit=1 (eff 1.01) → рост идёт до wall cap=120 (119.6 @100t), не до 110.
//   A4: p=200 > cap → голод спускает p к wall 120 (не «стабилен на 200»).
// АДЕКВАТНОСТЬ (B7 суть): p НЕ растёт бесконечно — сходится к wall/cap.
const { API, S, fresh, check } = require('./sim_env.js');
const { makeAPI } = require('./test_env.js');
const _E = makeAPI(null, '{ EPS: () => CONFIG.UI.EPSILON }'); // v12.131: EPS из CONFIG (единая точка)

// --- A1: p=100, нет literacy, 100 тиков → p не растёт (нет surplus без усилий) ---
{ fresh({ people: 100, woodWorkers: 0, priests: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
  for (let i = 0; i < 100; i++) API.tick();
  check('A1: p=100 idle 100t → p=100 (не растёт, got ' + S().people + ')', S().people === 100); }

// --- A2: scienceRate(pr=10) = 10 (priests×PRIEST_MULT, из config, не хардкод) ---
{ const A2 = makeAPI(null, '{ setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, scienceRate, PRIEST_MULT: () => CONFIG.SCI.PRIEST_MULT }');
  A2.setState({ ...A2.DEFAULT(), people: 100, priests: 10, woodWorkers: 0 });
  const rate = A2.scienceRate();
  check('A2: scienceRate(pr=10) = 10.0 (priests×PRIEST_MULT, got ' + rate + ')',
      Math.abs(rate - 10 * A2.PRIEST_MULT()) < _E.EPS()); }

// --- A3: p=100, literacy=1 (eff 1.01), 100 тиков → p ≤ cap 120 (ОГРАНИЧЕННЫЙ рост, не бесконечный) ---
{ fresh({ people: 100, woodWorkers: 0, priests: 0, literacyLevel: 1 });
  for (let i = 0; i < 100; i++) API.tick();
  check('A3: p=100 lit=1 100t → p ≤ 120 (ограничен wall/cap, не бесконечно, got ' + S().people + ')',
      S().people <= 120 && S().people > 100); }

// --- A4: wall-адекватность: p=200 > cap=120 → p НЕ растёт бесконечно, сходится к wall 120 ---
{ fresh({ people: 200, woodWorkers: 0, priests: 0, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
  for (let i = 0; i < 100; i++) API.tick();
  check('A4: p=200 100t → p = wall 120 (не растёт бесконечно, got ' + S().people + ')',
      S().people === 120);
  // wall стабилен: net=0, дальнейшие тики p=120 (v0.45 wall-invariant)
  for (let i = 0; i < 50; i++) API.tick();
  check('A4b: wall p=120 стабилен +50t (net=0, got ' + S().people + ')', S().people === 120); }

// --- A5: наука не экспоненциальна: p=100, pr=5, 10 тиков → sci = 50 (5/тик, не 17/тик) ---
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили (не было deficit),
// нужен surplus: ww=10, terr=1, lit=10 → foodLabor=85×1.1=93.5, stickCons=40, raw=93.5×1.1+40/3×1.1=117.35 > 100.
{ fresh({ people: 100, woodWorkers: 10, priests: 5, territoryLevel: 1, literacyLevel: 10 });
  for (let i = 0; i < 10; i++) API.tick();
  check('A5: sci после 10 тиков (pr=5) = 50 (5/тик, не экспоненциально, got ' + S().science + ')',
      Math.abs(S().science - 50) < _E.EPS()); }
