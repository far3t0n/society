// v12.305 (test-tddeltarow-boundary): tdDeltaRow() — Δ-клетка (td-d-*) edge-кейсы.
// Gap: tickrowval_boundary R3-R6 покрывает v-клетку/sci-rate/bar, но НЕ Δ-клетку tdDeltaCell:
// порог EPSILON (строгое >), noTick → ''+base-класс, posOnly (tick), дробные/большие, idempotent.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, rowVal, tdDeltaRow, TD_ROWS, set, fmtTick, fmtSigned, scienceRate, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const food0 = { produced: 0, consumption: 0, netSurplus: 0 };
const row = (id) => API.TD_ROWS.find(r => r.id === id);
// produced-строка: bar=true, но td-prod-fill в AUTO_IDS — bar-ветка не бросает.
const ctx = (dv) => ({ state: { tick: 7, science: 0, people: 100 }, lastTick: { tick: 6 }, d: { sci: 0, people: 0 }, noTick: false, food: food0 });
const EPS = API.EPS(); // 1e-9

// D1: dv > EPS → on=true, pos + fmtSigned
{
    API.tdDeltaRow(row('produced'), ctx(), 10, 5, false);
    check('D1 dv=5>EPS → td-d textContent="5" (fmtSigned без +? нет: >0 → "+5")', String(els['td-d-produced'].textContent) === '+5');
    check('D1 dv=5 → className="td-delta pos"', String(els['td-d-produced'].className) === 'td-delta pos');
}

// D2: dv=0 → zero '—'
{
    API.tdDeltaRow(row('produced'), ctx(), 10, 0, false);
    check('D2 dv=0 → textContent="—" (v12.92)', String(els['td-d-produced'].textContent) === '—');
    check('D2 dv=0 → className="td-delta zero" (v12.93)', String(els['td-d-produced'].className) === 'td-delta zero');
}

// D3: dv=EPS → zero (строгое >: |EPS| > EPS = false)
{
    API.tdDeltaRow(row('produced'), ctx(), 10, EPS, false);
    check('D3 dv=EPS → zero (строгое >)', String(els['td-d-produced'].textContent) === '—' && String(els['td-d-produced'].className) === 'td-delta zero');
}

// D4: dv=0.9×EPS → zero
{
    API.tdDeltaRow(row('produced'), ctx(), 10, 0.9 * EPS, false);
    check('D4 dv=0.9×EPS → zero', String(els['td-d-produced'].textContent) === '—');
}

// D5: dv=-EPS → neg (|dv|=EPS не > EPS → zero! строгое > на модуле)
{
    API.tdDeltaRow(row('produced'), ctx(), 10, -EPS, false);
    check('D5 dv=-EPS → zero (|−EPS|>EPS false — строгий порог на модуле)', String(els['td-d-produced'].textContent) === '—');
}

// D6: dv=-5 → neg, fmtSigned(-5)='-5'
{
    API.tdDeltaRow(row('produced'), ctx(), 10, -5, false);
    check('D6 dv=-5 → "-5" + neg', String(els['td-d-produced'].textContent) === '-5' && String(els['td-d-produced'].className) === 'td-delta neg');
}

// D7: noTick → '' + base-класс (stale pos/zero не живёт, v12.150)
{
    API.tdDeltaRow(row('produced'), ctx(), 10, 5, true);
    check('D7 noTick dv=5 → textContent="" (не "+5")', String(els['td-d-produced'].textContent) === '');
    check('D7 noTick → className="td-delta" (base, без бейджа)', String(els['td-d-produced'].className) === 'td-delta');
    // регрессия stale: предыдущий вызов был neg — класс сброшен
    API.tdDeltaRow(row('produced'), ctx(), 10, -5, true);
    check('D7b noTick после neg → base-класс (stale neg не живёт)', String(els['td-d-produced'].className) === 'td-delta');
}

// D8: tick-строка posOnly: dv<0 → zero (tick никогда neg, v11.19)
{
    API.tdDeltaRow(row('tick'), ctx(), '#7', -1, false);
    check('D8 tick posOnly dv=-1 → zero (не neg)', String(els['td-d-tick'].textContent) === '—' && String(els['td-d-tick'].className) === 'td-delta zero');
    API.tdDeltaRow(row('tick'), ctx(), '#7', 1, false);
    check('D8b tick posOnly dv=+1 → "+1" pos', String(els['td-d-tick'].textContent) === '+1' && String(els['td-d-tick'].className) === 'td-delta pos');
}

// D9: дробный dv → fmtTick 2dp
{
    API.tdDeltaRow(row('net'), ctx(), 3, 2.5, false);
    check('D9 dv=2.5 → "+2.50" (fmtTick 2dp)', String(els['td-d-net'].textContent) === '+2.50');
    API.tdDeltaRow(row('net'), ctx(), 3, -0.5, false);
    check('D9b dv=-0.5 → "-0.50"', String(els['td-d-net'].textContent) === '-0.50');
}

// D10: idempotent ×2 → идентичный textContent+className
{
    API.tdDeltaRow(row('sci'), ctx(), 5, 1.25, false);
    const t1 = String(els['td-d-sci'].textContent), c1 = String(els['td-d-sci'].className);
    API.tdDeltaRow(row('sci'), ctx(), 5, 1.25, false);
    check('D10 idempotent ×2 → идентичны', String(els['td-d-sci'].textContent) === t1 && String(els['td-d-sci'].className) === c1);
}

// D11: большие dv → fmtTick без exp (целое → String(floor))
{
    API.tdDeltaRow(row('sci'), ctx(), 5, 1e6, false);
    check('D11 dv=1e6 → "+1000000" (без экспоненты)', String(els['td-d-sci'].textContent) === '+1000000');
}

// D12: dv=NaN → |NaN|>EPS false → zero '—' (ФАКТ: не throw, не 'NaN')
{
    API.tdDeltaRow(row('sci'), ctx(), 5, NaN, false);
    check('D12 dv=NaN → zero "—" (|NaN|>EPS false)', String(els['td-d-sci'].textContent) === '—' && String(els['td-d-sci'].className) === 'td-delta zero');
}

// D13: dv=Infinity → on=true (|Inf|>EPS), fmtSigned → "+Infinity" (String(floor(Inf))=Inf... ФАКТ)
{
    API.tdDeltaRow(row('sci'), ctx(), 5, Infinity, false);
    check('D13 dv=Inf → pos (|Inf|>EPS true)', String(els['td-d-sci'].className).includes('pos'));
}

console.log('---');
console.log('tddeltarow_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);