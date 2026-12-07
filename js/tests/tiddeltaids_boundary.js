// v12.227 (test-tiddeltaids-boundary): tdDeltaIds() — прямые unit-тесты.
// Gap: tdDeltaIds() (js/tickdelta.js:76) — единая точка Δ-id (CODING_RULES 3),
// но 0 dedicated unit-coverage (только статические CSS-asserts в tickflash.js/layout.js).
// Функция: TD_ROWS.map(row => 'td-d-' + row.id) — 6 строк тик-панели.
// Контракт: массив строк, все с 'td-d-' префиксом, уникальные, порядок = TD_ROWS.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ TD_ROWS, tdDeltaIds }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: tdDeltaIds() возвращает массив
check('B1: tdDeltaIds() — массив', Array.isArray(API.tdDeltaIds()));

// B2: длина = TD_ROWS.length (6 строк)
check('B2: tdDeltaIds().length === TD_ROWS.length (6)', API.tdDeltaIds().length === API.TD_ROWS.length);

// B3: все элементы — строки
check('B3: все элементы — строки', API.tdDeltaIds().every(id => typeof id === 'string'));

// B4: все элементы начинаются с 'td-d-'
check('B4: все элементы начинаются с "td-d-"', API.tdDeltaIds().every(id => id.startsWith('td-d-')));

// B5: все элементы уникальные
check('B5: все элементы уникальные', new Set(API.tdDeltaIds()).size === API.tdDeltaIds().length);

// B6: порядок = TD_ROWS.map(row => 'td-d-' + row.id)
check('B6: порядок = TD_ROWS.map', JSON.stringify(API.tdDeltaIds()) === JSON.stringify(API.TD_ROWS.map(r => 'td-d-' + r.id)));

// B7: конкретные id (регрессия v12.148/v12.200)
const expected = ['td-d-tick', 'td-d-produced', 'td-d-consumption', 'td-d-net', 'td-d-sci', 'td-d-people'];
check('B7: конкретные id (tick/produced/consumption/net/sci/people)', JSON.stringify(API.tdDeltaIds()) === JSON.stringify(expected));

// B8: tdDeltaIds() — чистая функция (два вызова → равные массивы)
const a = API.tdDeltaIds();
const b = API.tdDeltaIds();
check('B8: чистая функция (два вызова → равные)', JSON.stringify(a) === JSON.stringify(b));

// B9: tdDeltaIds() не мутирует TD_ROWS
const before = JSON.stringify(API.TD_ROWS);
API.tdDeltaIds();
check('B9: не мутирует TD_ROWS', JSON.stringify(API.TD_ROWS) === before);

// B10: все id из TD_ROWS (каждый row.id → 'td-d-' + row.id в результате)
const idsFromRows = API.TD_ROWS.map(r => 'td-d-' + r.id);
check('B10: все id из TD_ROWS', JSON.stringify(API.tdDeltaIds()) === JSON.stringify(idsFromRows));

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
