// v12.521 (task-079): boundary-тест TD_DELTA_ELS кэш-контракт.
// Контракт: tdDeltaCell(id) → getElementById(id) ×1 на id (кэш), повторные вызовы → ×0.
// Паттерн v12.444 (ui.js UI_CACHE) / v12.416 (tickdelta.js barDomCache).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ tdDeltaCell, invalidateTickDeltaCellCache, TD_DELTA_ELS, tdDeltaEl, CONFIG: () => CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.CONFIG().UI.EPSILON;

// C1: invalidate → пустой кэш
API.invalidateTickDeltaCellCache();
check('C1 invalidateTickDeltaCellCache → TD_DELTA_ELS пуст', Object.keys(API.TD_DELTA_ELS).length === 0);

// C2: tdDeltaEl(id) ×2 → getElementById ×1 на id
let calls = 0;
const savedGet = API.document.getElementById;
API.document.getElementById = (id) => { calls++; return savedGet(id); };
API.invalidateTickDeltaCellCache();
API.tdDeltaEl('td-d-people');
API.tdDeltaEl('td-d-people');
check('C2 tdDeltaEl ×2 → getElementById ×1', calls === 1);
API.document.getElementById = savedGet;

// C3: tdDeltaCell ×2 (тот же id) → getElementById ×1 (кэш)
calls = 0;
API.document.getElementById = (id) => { calls++; return savedGet(id); };
API.invalidateTickDeltaCellCache();
API.tdDeltaCell('td-d-people', 1, EPS, false, null, false);
API.tdDeltaCell('td-d-people', 2, EPS, false, null, false);
check('C3 tdDeltaCell ×2 (тот же id) → getElementById ×1', calls === 1);
API.document.getElementById = savedGet;

// C4: 6 разных id → getElementById ×6 (кэш не схлопывает разные id)
calls = 0;
API.document.getElementById = (id) => { calls++; return savedGet(id); };
API.invalidateTickDeltaCellCache();
const ids = ['td-d-tick', 'td-d-produced', 'td-d-consumption', 'td-d-net', 'td-d-sci', 'td-d-people'];
for (const id of ids) API.tdDeltaCell(id, 1, EPS, false, null, false);
check('C4 6 id → getElementById ×6 (разные id не схлопываются)', calls === 6);
API.document.getElementById = savedGet;

// C5: кэш содержит id после вызова
API.invalidateTickDeltaCellCache();
API.tdDeltaCell('td-d-people', 1, EPS, false, null, false);
check('C5 кэш содержит td-d-people после вызова', 'td-d-people' in API.TD_DELTA_ELS);

// C6: invalidate → кэш пуст снова
API.invalidateTickDeltaCellCache();
check('C6 invalidate → кэш пуст снова', Object.keys(API.TD_DELTA_ELS).length === 0);

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');