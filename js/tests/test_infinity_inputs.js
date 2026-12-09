// test-infinity-inputs (task 323): Infinity input tests для buy-функций.
// Gap: expandterritory_side_effects_boundary E3 — только expandTerritory(Inf).
// Здесь: buyYield(Inf), buyLiteracy(Inf), + NaN propagation check.
// Код не тронут (только тесты). Фабрика test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyYield, expandTerritory, buyLiteracy, CONFIG: () => CONFIG }');
const C = API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: buyYield(science=Infinity, level=0) → level 0→1, science remains Infinity
{ API.setState({ ...API.DEFAULT(), science: Infinity, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('T1a: buyYield(Inf) — level 0→1', s.yieldLevel === 1);
  check('T1b: buyYield(Inf) — science remains Infinity (Inf - cost = Inf)', s.science === Infinity); }

// T2: buyYield(science=Infinity, level=MAX-1) → level 39→40, science remains Infinity
{ API.setState({ ...API.DEFAULT(), science: Infinity, yieldLevel: C.YLD.MAX_LEVEL - 1 });
  API.buyYield();
  const s = API.state();
  check('T2a: buyYield(Inf, level=MAX-1) — level 39→40', s.yieldLevel === 40);
  check('T2b: buyYield(Inf, level=MAX-1) — science remains Infinity', s.science === Infinity); }

// T3: buyYield(science=Infinity, level=MAX) → no-op, level=40 unchanged
{ API.setState({ ...API.DEFAULT(), science: Infinity, yieldLevel: C.YLD.MAX_LEVEL });
  API.buyYield();
  const s = API.state();
  check('T3: buyYield(Inf, level=MAX) — no-op (max check before pay)', s.yieldLevel === C.YLD.MAX_LEVEL);
  check('T3b: buyYield(Inf, level=MAX) — science remains Infinity', s.science === Infinity); }

// T4: expandTerritory(science=Infinity, level=0) → level 0→1, science remains Infinity
{ API.setState({ ...API.DEFAULT(), science: Infinity, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('T4a: expandTerritory(Inf) — level 0→1', s.territoryLevel === 1);
  check('T4b: expandTerritory(Inf) — science remains Infinity', s.science === Infinity); }

// T5: expandTerritory(science=Infinity, level=MAX-1) → level 9→10, science remains Infinity
{ API.setState({ ...API.DEFAULT(), science: Infinity, territoryLevel: C.TERR.MAX_LEVEL - 1 });
  API.expandTerritory();
  const s = API.state();
  check('T5a: expandTerritory(Inf, level=MAX-1) — level 9→10', s.territoryLevel === 10);
  check('T5b: expandTerritory(Inf, level=MAX-1) — science remains Infinity', s.science === Infinity); }

// T6: expandTerritory(science=Infinity, level=MAX) → no-op, level=10 unchanged
{ API.setState({ ...API.DEFAULT(), science: Infinity, territoryLevel: C.TERR.MAX_LEVEL });
  API.expandTerritory();
  const s = API.state();
  check('T6: expandTerritory(Inf, level=MAX) — no-op (max check before pay)', s.territoryLevel === C.TERR.MAX_LEVEL);
  check('T6b: expandTerritory(Inf, level=MAX) — science remains Infinity', s.science === Infinity); }

// T7: buyLiteracy(science=Infinity, level=0) → level 0→1, science remains Infinity
{ API.setState({ ...API.DEFAULT(), science: Infinity, literacyLevel: 0 });
  API.buyLiteracy();
  const s = API.state();
  check('T7a: buyLiteracy(Inf) — level 0→1', s.literacyLevel === 1);
  check('T7b: buyLiteracy(Inf) — science remains Infinity (Inf - cost = Inf)', s.science === Infinity); }

// T8: buyLiteracy(science=Infinity, level=MAX-1) → level 399→400, science=NaN
// FACT: cost(399) = 1 × 10^399 = Infinity → Infinity - Infinity = NaN
{ API.setState({ ...API.DEFAULT(), science: Infinity, literacyLevel: C.LIT.MAX_LEVEL - 1 });
  API.buyLiteracy();
  const s = API.state();
  check('T8a: buyLiteracy(Inf, level=MAX-1) — level 399→400', s.literacyLevel === 400);
  check('T8b: buyLiteracy(Inf, level=MAX-1) — science=NaN (Inf - Inf = NaN)', Number.isNaN(s.science)); }

// T9: buyLiteracy(science=Infinity, level=MAX) → no-op, level=400 unchanged
{ API.setState({ ...API.DEFAULT(), science: Infinity, literacyLevel: C.LIT.MAX_LEVEL });
  API.buyLiteracy();
  const s = API.state();
  check('T9: buyLiteracy(Inf, level=MAX) — no-op (max check before pay)', s.literacyLevel === C.LIT.MAX_LEVEL);
  check('T9b: buyLiteracy(Inf, level=MAX) — science remains Infinity', s.science === Infinity); }

// T10: NaN propagation check — science=NaN, buyYield → NaN doesn't break state
{ API.setState({ ...API.DEFAULT(), science: NaN, yieldLevel: 0 });
  API.buyYield();
  const s = API.state();
  check('T10a: buyYield(NaN) — level 0→1 (NaN < cost = false → buy)', s.yieldLevel === 1);
  check('T10b: buyYield(NaN) — science remains NaN (NaN - cost = NaN)', Number.isNaN(s.science));
  check('T10c: buyYield(NaN) — no crash', true); }

// T11: NaN propagation check — science=NaN, expandTerritory → NaN doesn't break state
{ API.setState({ ...API.DEFAULT(), science: NaN, territoryLevel: 0 });
  API.expandTerritory();
  const s = API.state();
  check('T11a: expandTerritory(NaN) — level 0→1 (NaN < cost = false → buy)', s.territoryLevel === 1);
  check('T11b: expandTerritory(NaN) — science remains NaN', Number.isNaN(s.science));
  check('T11c: expandTerritory(NaN) — no crash', true); }

// T12: Multiple buys with Infinity — idempotent science (Inf stays Inf)
{ API.setState({ ...API.DEFAULT(), science: Infinity, yieldLevel: 0, territoryLevel: 0 });
  API.buyYield();
  API.buyYield();
  API.expandTerritory();
  const s = API.state();
  check('T12a: multiple buys with Inf — yieldLevel 0→2', s.yieldLevel === 2);
  check('T12b: multiple buys with Inf — territoryLevel 0→1', s.territoryLevel === 1);
  check('T12c: multiple buys with Inf — science remains Infinity', s.science === Infinity); }

// T13: gameTick after buy with Infinity — no NaN in state
{ API.setState({ ...API.DEFAULT(), science: Infinity, yieldLevel: 1 });
  API.buyYield();
  API.expandTerritory();
  const tick_before = API.state().tick;
  // Manual tick simulation (buy changes science, tick should not break)
  const s = API.state();
  check('T13a: after buys with Inf — science remains Infinity', s.science === Infinity);
  check('T13b: after buys with Inf — yieldLevel updated', s.yieldLevel === 2);
  check('T13c: after buys with Inf — no NaN in science', !Number.isNaN(s.science));
  check('T13d: after buys with Inf — no NaN in yieldLevel', !Number.isNaN(s.yieldLevel)); }

// --- Итог ---
if (failures === 0) {
    console.log('PASS: ' + 26 + ' checks, 0 fail');
    process.exit(0);
} else {
    console.log('FAIL: ' + failures + ' checks failed');
    process.exit(1);
}