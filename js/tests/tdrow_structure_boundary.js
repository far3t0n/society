// v12.295: test-tdrow-structure-boundary — TD_ROWS структура (js/tickdelta.js:65).
// Gap: tiddeltaids_boundary.js B1-B10 — length/id/уникальность/порядок; tdrows_ctx_boundary.js K1-K8 — v/d вычисления.
// Gap: поля row (cls, posOnly, barId, bar, rate) напрямую не покрыты — только косвенно через render.
// E1-E15: структура TD_ROWS — чистая проверка полей (не вызов v/d, не DOM).

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ TD_ROWS }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// E1-E6: TD_ROWS — все 6 строк присутствуют
{
    check('E1: TD_ROWS[0] id=tick', API.TD_ROWS[0].id === 'tick');
    check('E2: TD_ROWS[1] id=produced', API.TD_ROWS[1].id === 'produced');
    check('E3: TD_ROWS[2] id=consumption', API.TD_ROWS[2].id === 'consumption');
    check('E4: TD_ROWS[3] id=net', API.TD_ROWS[3].id === 'net');
    check('E5: TD_ROWS[4] id=sci', API.TD_ROWS[4].id === 'sci');
    check('E6: TD_ROWS[5] id=people', API.TD_ROWS[5].id === 'people');
}

// E7: поля cls — все 6 строк (td-head/td-prod/td-cons/td-net/td-sci/td-people)
{
    check('E7a: TD_ROWS[0] cls=td-head', API.TD_ROWS[0].cls === 'td-head');
    check('E7b: TD_ROWS[1] cls=td-prod', API.TD_ROWS[1].cls === 'td-prod');
    check('E7c: TD_ROWS[2] cls=td-cons', API.TD_ROWS[2].cls === 'td-cons');
    check('E7d: TD_ROWS[3] cls=td-net', API.TD_ROWS[3].cls === 'td-net');
    check('E7e: TD_ROWS[4] cls=td-sci', API.TD_ROWS[4].cls === 'td-sci');
    check('E7f: TD_ROWS[5] cls=td-people', API.TD_ROWS[5].cls === 'td-people');
}

// E8-E9: posOnly — tick=true, остальные=undefined
{
    check('E8: TD_ROWS[0] posOnly=true (tick)', API.TD_ROWS[0].posOnly === true);
    check('E9: TD_ROWS[1-5] posOnly=undefined (не tick)', 
        API.TD_ROWS[1].posOnly === undefined && 
        API.TD_ROWS[2].posOnly === undefined && 
        API.TD_ROWS[3].posOnly === undefined && 
        API.TD_ROWS[4].posOnly === undefined && 
        API.TD_ROWS[5].posOnly === undefined);
}

// E10-E11: barId — produced/consumption
{
    check('E10: TD_ROWS[1] barId=prod', API.TD_ROWS[1].barId === 'prod');
    check('E11: TD_ROWS[2] barId=cons', API.TD_ROWS[2].barId === 'cons');
}

// E12: bar=true — 4 строки (produced/consumption/net/sci)
{
    check('E12a: TD_ROWS[1] bar=true (produced)', API.TD_ROWS[1].bar === true);
    check('E12b: TD_ROWS[2] bar=true (consumption)', API.TD_ROWS[2].bar === true);
    check('E12c: TD_ROWS[3] bar=true (net)', API.TD_ROWS[3].bar === true);
    check('E12d: TD_ROWS[4] bar=true (sci)', API.TD_ROWS[4].bar === true);
}

// E13: rate=true — sci
{
    check('E13: TD_ROWS[4] rate=true (sci)', API.TD_ROWS[4].rate === true);
}

// E14-E15: v/d функции как типы (не вызов, только проверка existence)
{
    check('E14: все v функции — тип function', 
        API.TD_ROWS.every(r => typeof r.v === 'function'));
    check('E15: все d функции — тип function', 
        API.TD_ROWS.every(r => typeof r.d === 'function'));
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
