// v12.329 (test-expandterritory-side-effects-boundary): expandTerritory() side-effect-контракт.
// Gap: territory_actions.js T1-T6 — level/science/cost/log; gameflow I1 — save через gameTick.
// НЕ покрыто: payScience (v0.49 общая точка покупок) вызывает saveState()+updateUI() —
// 0 тестов фиксируют save-контракт buy-пути expandTerritory + early-return до payScience-эффектов.
// Код не тронут. Фабрика test_env.js.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function mk() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, expandTerritory, log: () => log, CONFIG: () => CONFIG, SAVE_KEY: () => CONFIG.SAVE_KEY() }');
}
const snap = (API) => { const raw = API.localStorage.getItem(API.SAVE_KEY()); return raw ? JSON.parse(raw) : null; };

// T1: buy → saveState записан, снапшот после мутаций (level 1, science 500)
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  check('T1a: до buy — save нет', snap(API) === null);
  API.expandTerritory();
  check('T1b: buy — save есть', snap(API) !== null);
  const s = snap(API);
  check('T1c: save.territoryLevel === 1', s.territoryLevel === 1);
  check('T1d: save.science === 500', s.science === 500); }

// T2: save round-trip science (1000−500)
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  API.expandTerritory();
  check('T2: save.science round-trip 500', snap(API).science === 500); }

// T3: no-op (sci 499 < 500) → payScience не достигнут, save НЕ записан
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 499, territoryLevel: 0 });
  API.expandTerritory();
  check('T3a: no-op — level нетронут', API.state().territoryLevel === 0);
  check('T3b: no-op — save НЕ записан (early-return до payScience)', snap(API) === null); }

// T4: maxed → early-return до payScience, save не записан
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: API.CONFIG().TERR.MAX_LEVEL });
  API.expandTerritory();
  check('T4a: maxed — level нетронут', API.state().territoryLevel === API.CONFIG().TERR.MAX_LEVEL);
  check('T4b: maxed — sci нетронут', API.state().science === 1e9);
  check('T4c: maxed — save НЕ записан', snap(API) === null); }

// T5: repeat-buy 2× → save отражает последний уровень (terr 0→2)
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 2000, territoryLevel: 0 });
  API.expandTerritory(); // 500
  API.expandTerritory(); // 750
  check('T5a: terr 0→2', API.state().territoryLevel === 2);
  const s = snap(API);
  check('T5b: save — terr 2', s.territoryLevel === 2);
  check('T5c: save — science 750 (2000−500−750)', s.science === 750); }

// T6: save-контракт ключа — society_save_v<major>
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  API.expandTerritory();
  const key = API.SAVE_KEY();
  check('T6: SAVE_KEY = society_save_v12', key === 'society_save_v12');
  check('T6b: запись под SAVE_KEY', API.localStorage.getItem(key) !== null); }

// T7: UI-эффект — updateUI дотягивается (DOM people авто-AUTO_IDS, render без ошибки)
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  let threw = false;
  try { API.expandTerritory(); } catch (e) { threw = true; }
  check('T7: buy не падает (updateUI smoke)', !threw && API.el('people').textContent !== undefined); }

// T8: buy ≠ log-событие (log пуст при успешной покупке)
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  API.expandTerritory();
  check('T8: buy — log пуст', API.log().length === 0); }

// T9: maxed — log «макс», save не обновлён (early-return до payScience)
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 1e9, territoryLevel: API.CONFIG().TERR.MAX_LEVEL });
  API.expandTerritory();
  check('T9a: maxed — log содержит «макс»', API.log().some(l => l.includes('макс')));
  check('T9b: maxed — save не записан', snap(API) === null); }

// T10: дробный science (500.5 ≥ 500) → sci 0.5, level 1, save round-trip
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 500.5, territoryLevel: 0 });
  API.expandTerritory();
  check('T10a: sci 500.5 → 0.5', API.state().science === 0.5);
  check('T10b: level 0→1', API.state().territoryLevel === 1);
  check('T10c: save.science === 0.5', snap(API).science === 0.5); }

// T11: no-op — state не мутирует (deep-equal)
{ const API = mk();
  const before = JSON.stringify({ ...API.DEFAULT(), science: 499, territoryLevel: 0 });
  API.setState(JSON.parse(before));
  API.expandTerritory();
  check('T11: no-op — state deep-equal', JSON.stringify(API.state()) === before); }

// T12: repeat при sci<cost → level не растёт, save не пишется
{ const API = mk();
  API.setState({ ...API.DEFAULT(), science: 499, territoryLevel: 0 });
  API.expandTerritory();
  API.expandTerritory();
  check('T12a: level не растёт', API.state().territoryLevel === 0);
  check('T12b: save не пишется', snap(API) === null); }

// T13: buy на terr=9 (last) → level 10, cost 500×1.5^9
{ const API = mk();
  const cost9 = 500 * Math.pow(1.5, 9);
  API.setState({ ...API.DEFAULT(), science: cost9 + 1, territoryLevel: 9 });
  API.expandTerritory();
  check('T13a: terr 9→10', API.state().territoryLevel === 10);
  check('T13b: sci deduct cost9', Math.abs(API.state().science - 1) < API.CONFIG().UI.EPSILON);
  check('T13c: save.territoryLevel === 10', snap(API).territoryLevel === 10); }

// T14: buy не мутирует CONFIG
{ const API = mk();
  const C = API.CONFIG();
  const cfgBefore = JSON.stringify({ base: C.TERR.BASE_COST, mult: C.TERR.COST_MULT, max: C.TERR.MAX_LEVEL });
  API.setState({ ...API.DEFAULT(), science: 1000, territoryLevel: 0 });
  API.expandTerritory();
  check('T14: CONFIG не мутирован', JSON.stringify({ base: C.TERR.BASE_COST, mult: C.TERR.COST_MULT, max: C.TERR.MAX_LEVEL }) === cfgBefore); }

console.log('---');
console.log('expandterritory_side_effects_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);