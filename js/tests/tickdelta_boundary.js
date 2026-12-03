// test-tickdelta-boundary: tdDeltaCell/tdDeltaTxt/deltaCls/tickMovement/tdRowCls — v12.48.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tdDeltaCell, tdDeltaTxt, deltaCls, tickMovement, tdRowCls, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const eps = API.EPS();

// T1: v=0 → textContent='', class=baseCls
{
    const el = API.el('td-test-1');
    API.tdDeltaCell('td-test-1', 0, eps, false, null, false);
    check('T1: v=0 → textContent=— (v12.92)', el.textContent === '—');
    check('T1: v=0 → class="td-delta zero" (v12.93: zero-бейдж)', el.className === 'td-delta zero');
}

// T2: v=eps → |v| не > eps → ''
{
    const el = API.el('td-test-2');
    API.tdDeltaCell('td-test-2', eps, eps, false, null, false);
    check('T2: v=eps → textContent=— (v12.92)', el.textContent === '—');
    check('T2: v=eps → class="td-delta zero" (v12.93: zero-бейдж)', el.className === 'td-delta zero');
}

// T3: v=1, posOnly=true → '+1', pos
{
    const el = API.el('td-test-3');
    API.tdDeltaCell('td-test-3', 1, eps, true, null, false);
    check('T3: v=1 posOnly → "+1"', el.textContent === '+1');
    check('T3: v=1 posOnly → class pos', el.className === 'td-delta pos');
}

// T4: v=-1, posOnly=true → '' (v>0 не проходит)
{
    const el = API.el('td-test-4');
    API.tdDeltaCell('td-test-4', -1, eps, true, null, false);
    check('T4: v=-1 posOnly → textContent=— (v12.92)', el.textContent === '—');
    check('T4: v=-1 posOnly → class="td-delta zero" (v12.93: zero-бейдж)', el.className === 'td-delta zero');
}

// T5: v=-1, posOnly=false → '-1', neg
{
    const el = API.el('td-test-5');
    API.tdDeltaCell('td-test-5', -1, eps, false, null, false);
    check('T5: v=-1 → "-1"', el.textContent === '-1');
    check('T5: v=-1 → class neg', el.className === 'td-delta neg');
}

// T6: noTick=true → '' (always)
{
    const el = API.el('td-test-6');
    API.tdDeltaCell('td-test-6', 99, eps, false, null, true);
    check('T6: noTick → textContent=""', el.textContent === '');
    check('T6: noTick → class="td-delta"', el.className === 'td-delta');
}

// T7: tdDeltaTxt noTick=true → ''
{
    check('T7: tdDeltaTxt noTick → ""', API.tdDeltaTxt(true, 5) === '');
}

// T8: tdDeltaTxt noTick=false, d=5 → '+5'
{
    check('T8: tdDeltaTxt d=5 → "+5"', API.tdDeltaTxt(false, 5) === '+5');
}

// T9: tdDeltaTxt noTick=false, d=0 → '' (|d| не > eps)
{
    check('T9: tdDeltaTxt d=0 → — (v12.93: zero-бейдж)', API.tdDeltaTxt(false, 0) === '—');
}

// T10: deltaCls(0) → ''
{
    check('T10: deltaCls(0) → ""', API.deltaCls(0) === '');
    check('T10: deltaCls(1) → "pos"', API.deltaCls(1) === 'pos');
    check('T10: deltaCls(-1) → "neg"', API.deltaCls(-1) === 'neg');
}

// T11: tickMovement(0, {people:0,sci:0}) → false
{
    check('T11: no movement → false', API.tickMovement(0, { people: 0, sci: 0 }) === false);
}

// T12: tickMovement(net=1) → true
{
    check('T12: net>0 → true', API.tickMovement(1, { people: 0, sci: 0 }) === true);
}

// T13: tickMovement(people>0) → true
{
    check('T13: people>0 → true', API.tickMovement(0, { people: 1, sci: 0 }) === true);
}

// T14: tickMovement(sci>0) → true
{
    check('T14: sci>0 → true', API.tickMovement(0, { people: 0, sci: 1 }) === true);
}

// T15-T17: tdRowCls
{
    check('T15: tdRowCls pos', API.tdRowCls('td-prod', 1) === 'td-row td-prod pos');
    check('T16: tdRowCls zero', API.tdRowCls('td-prod', 0) === 'td-row td-prod zero');
    check('T17: tdRowCls neg', API.tdRowCls('td-prod', -1) === 'td-row td-prod neg');
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
