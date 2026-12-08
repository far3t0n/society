// v12.478 (test-tdrows-table-boundary): TD_ROWS — таблица-контракт строк тик-панели.
// Gap: существующие тесты (tdrow_structure_boundary E1-E15, tiddeltaids_boundary B1-B10)
// проверяют поля и tdDeltaIds по отдельности. Здесь — сквозной контракт таблицы:
// порядок ↔ id ↔ Δ-id (1:1), bar/signed/posOnly/rate — согласованность.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ TD_ROWS, tdDeltaIds }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: TD_ROWS.length === 6
check('T1: TD_ROWS.length === 6', API.TD_ROWS.length === 6);

// T2: порядок id === ['tick','produced','consumption','net','sci','people']
const expectedIds = ['tick', 'produced', 'consumption', 'net', 'sci', 'people'];
const actualIds = API.TD_ROWS.map(r => r.id);
check('T2: порядок id', JSON.stringify(actualIds) === JSON.stringify(expectedIds));

// T3: tdDeltaIds() ↔ TD_ROWS (1:1, порядок)
const deltaIds = API.tdDeltaIds();
check('T3: tdDeltaIds() 1:1 с TD_ROWS', deltaIds.length === API.TD_ROWS.length &&
    deltaIds.every((did, i) => did === 'td-d-' + API.TD_ROWS[i].id));

// T4: tick row — posOnly=true
check('T4: tick row posOnly=true', API.TD_ROWS[0].posOnly === true);

// T5: net row — signed=true
check('T5: net row signed=true', API.TD_ROWS[3].signed === true);

// T6: sci row — rate=true
check('T6: sci row rate=true', API.TD_ROWS[4].rate === true);

// T7: bar только у produced/consumption/net/sci (не у tick/people)
const barIds = API.TD_ROWS.filter(r => r.bar === true).map(r => r.id);
check('T7: bar только у [produced,consumption,net,sci]', JSON.stringify(barIds) === JSON.stringify(['produced', 'consumption', 'net', 'sci']));

// T8: signed только у net (остальные не signed)
const signedIds = API.TD_ROWS.filter(r => r.signed === true).map(r => r.id);
check('T8: signed только у net', JSON.stringify(signedIds) === JSON.stringify(['net']));

// T9: rate только у sci
const rateIds = API.TD_ROWS.filter(r => r.rate === true).map(r => r.id);
check('T9: rate только у sci', JSON.stringify(rateIds) === JSON.stringify(['sci']));

// T10: posOnly только у tick
const posOnlyIds = API.TD_ROWS.filter(r => r.posOnly === true).map(r => r.id);
check('T10: posOnly только у tick', JSON.stringify(posOnlyIds) === JSON.stringify(['tick']));

// T11: barId только у produced/consumption
const barIdIds = API.TD_ROWS.filter(r => r.barId !== undefined).map(r => r.id);
check('T11: barId только у produced/consumption', JSON.stringify(barIdIds) === JSON.stringify(['produced', 'consumption']));

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);