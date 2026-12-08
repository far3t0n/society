// test-expandterritory-buyyield-edge-boundary (v12.377): edge-кейсы expandTerritory/buyYield.
// Gap: actions.js T1-T6 — только happy-path (level 0→1, max=40); edge/boundary НЕ покрыты.
// E1-E12: expandTerritory edge-кейсы (sci<cost, level=MAX-1, level=MAX, log-контракт, idempotent, NaN, -100, purity).
// E13-E20: buyYield edge-кейсы (sci<cost, level=MAX-1, level=MAX, log-контракт, idempotent).
// Код не тронут (только тесты). Фабрика test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, expandTerritory, buyYield, log: () => log, CONFIG: () => CONFIG }');
const C = API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- expandTerritory ---

// E1: sci=0, level=0 → no-op (sci < cost 500)
{ API.setState({ ...API.DEFAULT(), science: 0, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('E1: sci=0 < cost 500 — level нетронуто', s.territoryLevel === 0);
  check('E1: sci=0 — sci нетронуто', s.science === 0); }

// E2: sci=500, level=0 → покупка, level=1, sci=0
{ API.setState({ ...API.DEFAULT(), science: 500, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('E2: sci=500 >= cost 500 — level 0→1', s.territoryLevel === 1);
  check('E2: sci=500 → 0 (cost 500)', s.science === 0); }

// E3: sci=499.9, level=0 → no-op (sci < 500, boundary strict <)
{ API.setState({ ...API.DEFAULT(), science: 499.9, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('E3: sci=499.9 < 500 — level нетронуто', s.territoryLevel === 0);
  check('E3: sci=499.9 — sci нетронуто', s.science === 499.9); }

// E4: sci=1000, level=0 → покупка, level=1, sci=500
{ API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('E4: sci=1000 — level 0→1', s.territoryLevel === 1);
  check('E4: sci=1000 → 500 (cost 500)', s.science === 500); }

// E5: level=MAX-1=9, sci=1e9 → покупка, level=10
{ API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: 9 });
  API.expandTerritory();
  const s = API.state();
  check('E5: level=9 (MAX-1) → покупка, level=10', s.territoryLevel === 10);
  check('E5: sci deduct > 0', s.science < 1e9); }

// E6: level=MAX=10 → no-op, log «🌍 территория: макс»
{ API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: C.TERR.MAX_LEVEL });
  const before = API.log().length;
  API.expandTerritory();
  const s = API.state();
  check('E6: level=MAX — level нетронуто', s.territoryLevel === C.TERR.MAX_LEVEL);
  check('E6: level=MAX — sci нетронуто', s.science === 1e9);
  check('E6: level=MAX — logMsg «территория: макс»', API.log().slice(0, API.log().length - before).some(l => l.includes('территория: макс'))); }

// E7: level=MAX, sci=0 → no-op, log (без sci-deduct)
{ API.setState({ ...API.DEFAULT(), science: 0, territoryLevel: C.TERR.MAX_LEVEL });
  API.expandTerritory();
  const s = API.state();
  check('E7: level=MAX, sci=0 — level нетронуто', s.territoryLevel === C.TERR.MAX_LEVEL);
  check('E7: level=MAX, sci=0 — sci нетронуто', s.science === 0); }

// E8: repeated calls level=0 → level=1, level=2 (idempotent)
{ API.setState({ ...API.DEFAULT(), science: 2000, territoryLevel: 0 });
  API.expandTerritory(); // level 0→1, sci 2000→1500
  API.expandTerritory(); // level 1→2, sci 1500→750 (cost 750)
  const s = API.state();
  check('E8: repeated calls — level 0→1→2', s.territoryLevel === 2);
  check('E8: sci deduct ×2', s.science < 2000); }

// E9: sci=NaN → ФАКТ: NaN < cost = false → payScience НЕ early-return → deduct (NaN-500=NaN), apply вызван, level 0→1
// (payscience_boundary.js B10 — тот же контракт: NaN не блокирует покупку)
{ API.setState({ ...API.DEFAULT(), science: NaN, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('E9: sci=NaN — ФАКТ: level 0→1 (NaN < cost = false → buy)', s.territoryLevel === 1);
  check('E9: sci=NaN → NaN (NaN − 500 = NaN)', Number.isNaN(s.science)); }

// E10: sci=-100 → no-op (sci < cost)
{ API.setState({ ...API.DEFAULT(), science: -100, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('E10: sci=-100 < cost — level нетронуто', s.territoryLevel === 0);
  check('E10: sci=-100 — sci нетронуто', s.science === -100); }

// E11: log-контракт: при level=MAX logMsg вызван 1×
{ API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: C.TERR.MAX_LEVEL });
  const before = API.log().length;
  API.expandTerritory();
  const after = API.log().slice(0, API.log().length - before);
  check('E11: logMsg вызван 1×', after.length === 1);
  check('E11: logMsg содержит «территория: макс»', after[0].includes('территория: макс')); }

// E12: purity: level=0, sci=500 → expandTerritory → level=1 (state мутирует через payScience, не напрямую)
{ API.setState({ ...API.DEFAULT(), science: 500, territoryLevel: 0 });
  const before = { ...API.state() };
  API.expandTerritory();
  const after = API.state();
  check('E12: buy — state мутирует (level changed)', after.territoryLevel !== before.territoryLevel);
  check('E12: buy — state мутирует (science changed)', after.science !== before.science); }

// --- buyYield ---

// E13: sci=0, level=0 → no-op (sci < cost 100)
{ API.setState({ ...API.DEFAULT(), science: 0, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('E13: sci=0 < cost 100 — level нетронуто', s.yieldLevel === 0);
  check('E13: sci=0 — sci нетронуто', s.science === 0); }

// E14: sci=100, level=0 → покупка, level=1, sci=0
{ API.setState({ ...API.DEFAULT(), science: 100, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('E14: sci=100 >= cost 100 — level 0→1', s.yieldLevel === 1);
  check('E14: sci=100 → 0 (cost 100)', s.science === 0); }

// E15: sci=99.9, level=0 → no-op (sci < 100, boundary strict <)
{ API.setState({ ...API.DEFAULT(), science: 99.9, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('E15: sci=99.9 < 100 — level нетронуто', s.yieldLevel === 0);
  check('E15: sci=99.9 — sci нетронуто', s.science === 99.9); }

// E16: sci=1000, level=0 → покупка, level=1, sci=900
{ API.setState({ ...API.DEFAULT(), science: 1000, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('E16: sci=1000 — level 0→1', s.yieldLevel === 1);
  check('E16: sci=1000 → 900 (cost 100)', s.science === 900); }

// E17: level=MAX-1=39, sci=1e9 → покупка, level=40
{ API.setState({ ...API.DEFAULT(), science: 1e9, yieldLevel: 39 });
  API.buyYield();
  const s = API.state();
  check('E17: level=39 (MAX-1) → покупка, level=40', s.yieldLevel === 40);
  check('E17: sci deduct > 0', s.science < 1e9); }

// E18: level=MAX=40 → no-op, log «🌾 урожайность: макс»
{ API.setState({ ...API.DEFAULT(), science: 1e9, yieldLevel: C.YLD.MAX_LEVEL });
  const before = API.log().length;
  API.buyYield();
  const s = API.state();
  check('E18: level=MAX — level нетронуто', s.yieldLevel === C.YLD.MAX_LEVEL);
  check('E18: level=MAX — sci нетронуто', s.science === 1e9);
  check('E18: level=MAX — logMsg «урожайность: макс»', API.log().slice(0, API.log().length - before).some(l => l.includes('урожайность: макс'))); }

// E19: repeated calls level=0 → level=1, level=2 (idempotent)
{ API.setState({ ...API.DEFAULT(), science: 300, yieldLevel: 0 });
  API.buyYield(); // level 0→1, sci 300→200
  API.buyYield(); // level 1→2, sci 200→80 (cost 120 = 100×1.2^1)
  const s = API.state();
  check('E19: repeated calls — level 0→1→2', s.yieldLevel === 2);
  check('E19: sci deduct ×2', s.science < 300); }

// E20: log-контракт: при level=MAX logMsg вызван 1×
{ API.setState({ ...API.DEFAULT(), science: 1e9, yieldLevel: C.YLD.MAX_LEVEL });
  const before = API.log().length;
  API.buyYield();
  const after = API.log().slice(0, API.log().length - before);
  check('E20: logMsg вызван 1×', after.length === 1);
  check('E20: logMsg содержит «урожайность: макс»', after[0].includes('урожайность: макс')); }

// --- Итог ---
if (failures === 0) {
    console.log('PASS: 40 checks, 0 fail');
    process.exit(0);
} else {
    console.log('FAIL: ' + failures + ' checks failed');
    process.exit(1);
}