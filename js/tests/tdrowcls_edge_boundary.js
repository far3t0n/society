// v12.294 (test-tdrowcls-edge-boundary): tdRowCls() (js/tickdelta.js:60) — edge-кейсы.
// Gap: T15-T17 (tickdelta_boundary) + v11.20 (tickdelta_render) покрывают pos/zero/neg
// только на 'td-prod'/'td-net'. Здесь — все 6 cls из TD_ROWS напрямую + edge-входы
// (дробные, Inf, NaN, -0, subnormal, eps-шум). Код НЕ тронут.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ tdRowCls, TD_ROWS }');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const INF = Infinity, NEG_INF = -Infinity, NAN = NaN;

// E1: все 6 cls из TD_ROWS — формат 'td-row <cls> <pos|neg|zero>'
{
    const clsList = API.TD_ROWS.map(r => r.cls);
    check('E1: TD_ROWS cls count = 6', clsList.length === 6, clsList.join(','));
    for (const cls of clsList) {
        check('E1: ' + cls + ' pos', API.tdRowCls(cls, 5) === 'td-row ' + cls + ' pos');
        check('E1: ' + cls + ' zero', API.tdRowCls(cls, 0) === 'td-row ' + cls + ' zero');
        check('E1: ' + cls + ' neg', API.tdRowCls(cls, -5) === 'td-row ' + cls + ' neg');
    }
}

// E2: дробные v — pos/neg по знаку (не по округлению)
{
    check('E2: 0.5 → pos', API.tdRowCls('td-net', 0.5) === 'td-row td-net pos');
    check('E2: -0.5 → neg', API.tdRowCls('td-net', -0.5) === 'td-row td-net neg');
    check('E2: 0.001 → pos (>0)', API.tdRowCls('td-net', 0.001) === 'td-row td-net pos');
    check('E2: -0.001 → neg', API.tdRowCls('td-net', -0.001) === 'td-row td-net neg');
}

// E3: Inf / -Inf
{
    check('E3: Inf → pos', API.tdRowCls('td-sci', INF) === 'td-row td-sci pos');
    check('E3: -Inf → neg', API.tdRowCls('td-sci', NEG_INF) === 'td-row td-sci neg');
}

// E4: NaN → zero (NaN > 0 = false, NaN < 0 = false → else-ветка 'zero')
{
    check('E4: NaN → zero', API.tdRowCls('td-people', NAN) === 'td-row td-people zero');
}

// E5: -0 → zero (-0 > 0 = false, -0 < 0 = false → 'zero'; -0 не отрицательный)
{
    check('E5: -0 → zero', API.tdRowCls('td-head', -0) === 'td-row td-head zero');
    check('E5: -0 === 0 (строгое >/<)', Object.is(-0, 0) === false); // факт: -0 !== 0 по Object.is, но >/< равны
}

// E6: subnormal (5e-324 — минимальный положительный) → pos
{
    check('E6: 5e-324 → pos (subnormal)', API.tdRowCls('td-cons', 5e-324) === 'td-row td-cons pos');
    check('E6: -5e-324 → neg', API.tdRowCls('td-cons', -5e-324) === 'td-row td-cons neg');
}

// E7: eps-шум (1e-12) — tdRowCls НЕ использует EPSILON (в отличие от tdDeltaCell):
// 1e-12 > 0 → pos (ФАКТ: нет порога, в отличие от tdDeltaCell где |v|>eps)
{
    check('E7: 1e-12 → pos (нет eps-порога в tdRowCls)', API.tdRowCls('td-prod', 1e-12) === 'td-row td-prod pos');
    check('E7: -1e-12 → neg', API.tdRowCls('td-prod', -1e-12) === 'td-row td-prod neg');
}

// E8: большие значения (1e308, 1e-308)
{
    check('E8: 1e308 → pos', API.tdRowCls('td-net', 1e308) === 'td-row td-net pos');
    check('E8: 1e-308 → pos', API.tdRowCls('td-net', 1e-308) === 'td-row td-net pos');
}

// E9: пустой cls — формат 'td-row  pos' (двойной пробел, ФАКТ из tickdelta_render v11.20)
{
    check('E9: empty cls → "td-row  pos"', API.tdRowCls('', 2) === 'td-row  pos');
    check('E9: empty cls + 0 → "td-row  zero"', API.tdRowCls('', 0) === 'td-row  zero');
}

// E10: idempotent — 2 вызова с одним cls → тот же результат
{
    check('E10: idempotent pos', API.tdRowCls('td-head', 3) === API.tdRowCls('td-head', 3));
    check('E10: idempotent neg', API.tdRowCls('td-head', -3) === API.tdRowCls('td-head', -3));
}

// E11: строковый cls (не из TD_ROWS) — формат сохраняется
{
    check('E11: custom cls "foo" pos', API.tdRowCls('foo', 1) === 'td-row foo pos');
    check('E11: custom cls "foo" neg', API.tdRowCls('foo', -1) === 'td-row foo neg');
}

// E12: симметрия pos/neg — tdRowCls(cls, v) и tdRowCls(cls, -v) дают pos/neg пары
{
    for (const cls of API.TD_ROWS.map(r => r.cls)) {
        const pos = API.tdRowCls(cls, 7.5);
        const neg = API.tdRowCls(cls, -7.5);
        check('E12: ' + cls + ' симметрия 7.5/-7.5',
            pos.endsWith(' pos') && neg.endsWith(' neg') && pos.slice(0, -4) === neg.slice(0, -4));
    }
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');