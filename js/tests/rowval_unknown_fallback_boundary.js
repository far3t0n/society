// test-rowval-unknown-fallback (P3, сгенерированная): rowVal() fallback-ветка для unknown row.id.
// Gap: tickrowval_boundary R1-R6 (6 row.id из TD_ROWS) + rowval_defaults_boundary S1-S9
// (структура ROW_VAL_DEFAULTS) — fallback `ROW_VAL_DEFAULTS[row.id] || { fromDelta: 'people' }`
// (js/tickdelta.js:156) НЕ покрыт: unknown id → spec={fromDelta:'people'} → d.people.
// Defensive-ветка (в проде все id из таблицы), контракт зафиксирован здесь. Код не тронут.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ rowVal, TD_ROWS, ROW_VAL_DEFAULTS }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const d = { sci: 0.5, people: 7, tick: 3 };
const food = { produced: 8, consumption: 6, netSurplus: 2 };
const mystery = { id: 'mystery' }; // id НЕ в ROW_VAL_DEFAULTS → fallback

// F1: unknown id → d.people (fallback spec {fromDelta:'people'})
check('F1: unknown id → d.people=7 (fallback)', API.rowVal(mystery, food, d, false) === 7);

// F2: unknown id, d.people=0 → 0
check('F2: unknown id, d.people=0 → 0', API.rowVal(mystery, food, { ...d, people: 0 }, false) === 0);

// F3: unknown id, дробный d.people → дробное (нет round/floor)
check('F3: unknown id, дробный people → 7.25', API.rowVal(mystery, food, { ...d, people: 7.25 }, false) === 7.25);

// F4: unknown id, noTick=true → всё равно d.people (fallback не имеет noTick-ветки)
check('F4: unknown id, noTick=true → d.people (нет noTick-ветки)', API.rowVal(mystery, food, d, true) === 7);

// F5: unknown id, food не читается (fromDelta, не fromFood): food отсутствует → не throw
check('F5: unknown id, food={} → d.people (food не читается)', API.rowVal(mystery, {}, d, false) === 7);

// F6: idempotent ×2
check('F6: unknown id idempotent ×2', API.rowVal(mystery, food, d, false) === API.rowVal(mystery, food, d, false));

// F7: id='' (пустая строка) → fallback
check('F7: id="" → fallback d.people', API.rowVal({ id: '' }, food, d, false) === 7);

// F8: id=null → fallback (ROW_VAL_DEFAULTS[null]=undefined)
check('F8: id=null → fallback d.people', API.rowVal({ id: null }, food, d, false) === 7);

// F9: id=undefined → fallback
check('F9: id=undefined → fallback d.people', API.rowVal({ id: undefined }, food, d, false) === 7);

// F10: все 6 TD_ROWS id НЕ попадают в fallback (таблица полная — контракт)
{
    const unknownIds = API.TD_ROWS.map(r => r.id).filter(id => !(id in API.ROW_VAL_DEFAULTS));
    check('F10: все TD_ROWS id есть в ROW_VAL_DEFAULTS', unknownIds.length === 0, unknownIds.join(','));
}

console.log('---');
console.log('rowval_unknown_fallback_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);