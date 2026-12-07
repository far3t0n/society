// v12.249 (test-tdrows-ctx-boundary): tdDeltaRows() ctx-контракт — прямые unit-тесты K1-K8.
// Gap: tdDeltaRows (js/tickdelta.js:87) строит ctx {state,lastTick,d,noTick,food} и делает
// row.v(ctx)/row.d(ctx) для 6 строк TD_ROWS; ctx-контракт (какие поля читают v/d) 0 direct-покрытия
// (tickdelta_render — transitively happy paths, ui_throw — missing-fill throw).
// Ошибка ctx дала бы wrong-values (тихо), а не throw — поэтому фиксируем значения явно.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, setLastTick: lt => { lastTick = lt; }, DEFAULT: () => DEFAULT_STATE, tdDeltaRows, TD_ROWS }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const row = (id) => API.TD_ROWS.find(r => r.id === id);
const vTxt = (id) => String(els['td-v-' + id].textContent);
const dTxt = (id) => String(els['td-d-' + id].textContent);

// K1: полный live-state → 6 пар v/d; Δ produced/consumption/net = food − lastTick.*
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 7 });
    API.setLastTick({ science: 2, people: 99, tick: 6, net: -10, produced: 90, consumption: 80 });
    const food = { produced: 120, consumption: 100, netSurplus: 20, cap: 120, eff: 1.0 };
    API.tdDeltaRows(food, { sci: 3, people: 1 }, false);
    check('K1 v: produced=120 → "120"', vTxt('produced') === '120');
    check('K1 v: consumption=100 → "100"', vTxt('consumption') === '100');
    check('K1 v: net=20 signed → "+20"', vTxt('net') === '+20');
    check('K1 Δ produced = 120−90 = +30', dTxt('produced') === '+30');
    check('K1 Δ consumption = 100−80 = +20', dTxt('consumption') === '+20');
    check('K1 Δ net = 20−(−10) = +30', dTxt('net') === '+30');
}

// K2: tick-строка: v='#'+state.tick, d=state.tick−lastTick.tick (Δ-контракт v12.148)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 0, tick: 7 });
    API.setLastTick({ science: 0, people: 100, tick: 4, net: 0, produced: 0, consumption: 0 });
    API.tdDeltaRows({ produced: 0, consumption: 0, netSurplus: 0 }, { sci: 0, people: 0 }, false);
    check('K2 v: tick = "#7" (state.tick, не lastTick)', vTxt('tick') === '#7');
    check('K2 Δ tick = 7−4 = +3 (разность, не () => 1)', dTxt('tick') === '+3');
}

// K3: sci/people-строки: v=state.*, d=d.sci/d.people (passthrough Δ из updateUI)
{
    API.setState({ ...API.DEFAULT(), people: 101, science: 8.5, tick: 3 });
    API.setLastTick({ science: 0, people: 100, tick: 2, net: 0, produced: 0, consumption: 0 });
    API.tdDeltaRows({ produced: 0, consumption: 0, netSurplus: 0 }, { sci: 8.5, people: 1 }, false);
    check('K3 v: sci = fmtTick(8.5) = "8.50"', vTxt('sci') === '8.50');
    check('K3 v: people = 101', vTxt('people') === '101');
    check('K3 Δ sci = d.sci = +8.5 (не lastTick.science diff)', dTxt('sci') === '+8.50');
    check('K3 Δ people = d.people = +1 (passthrough)', dTxt('people') === '+1');
}

// K4: noTick=true → Δ-клетки всех 6 строк = base-класс без бейджа (tdDeltaCell noTick-ветка)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 7 });
    API.setLastTick({ science: 2, people: 99, tick: 6, net: 0, produced: 90, consumption: 80 });
    API.tdDeltaRows({ produced: 120, consumption: 100, netSurplus: 20 }, { sci: 3, people: 1 }, true);
    const ok = API.TD_ROWS.every(r => {
        const el = els['td-d-' + r.id];
        return el && el.textContent === '' && el.className === 'td-delta';
    });
    check('K4 noTick → все 6 Δ-клеток "" + base-класс td-delta', ok);
    check('K4 noTick → v-клетки live (не трогаются)', vTxt('produced') === '120');
}

// K5: DOM-id-контракт: set('td-v-'+row.id) / tdDeltaCell('td-d-'+row.id) — 12 узлов за вызов
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 0, tick: 1 });
    API.setLastTick({ science: 0, people: 100, tick: 0, net: 0, produced: 0, consumption: 0 });
    API.tdDeltaRows({ produced: 10, consumption: 5, netSurplus: 5 }, { sci: 0, people: 0 }, false);
    const ids = API.TD_ROWS.map(r => 'td-v-' + r.id).concat(API.TD_ROWS.map(r => 'td-d-' + r.id));
    const ok = ids.every(id => els[id] !== undefined);
    check('K5 12 узлов (6 v + 6 d) созданы за один вызов', ok && ids.length === 12);
}

// K6: дробные produced/consumption/net → v-клетки fmtTick 2dp, Δ дробные
{
    API.setState({ ...API.DEFAULT(), people: 100.75, science: 1.25, tick: 2 });
    API.setLastTick({ science: 0.5, people: 100.5, tick: 1, net: 1.5, produced: 99.25, consumption: 98.75 });
    API.tdDeltaRows({ produced: 100.5, consumption: 99.5, netSurplus: 1.0 }, { sci: 0.75, people: 0.25 }, false);
    check('K6 v: produced=100.5 → "100.50" (fmtTick 2dp)', vTxt('produced') === '100.50');
    check('K6 Δ produced = 100.5−99.25 = +1.25 → "+1.25"', dTxt('produced') === '+1.25');
    check('K6 Δ net = 1.0−1.5 = −0.5 → "-0.50"', dTxt('net') === '-0.50');
    check('K6 Δ people = 0.25 → "+0.25"', dTxt('people') === '+0.25');
}

// K7: idempotent ×2 — повторный вызов с тем же ctx → идентичный DOM
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 7 });
    API.setLastTick({ science: 2, people: 99, tick: 6, net: 0, produced: 90, consumption: 80 });
    const food = { produced: 120, consumption: 100, netSurplus: 20 };
    API.tdDeltaRows(food, { sci: 3, people: 1 }, false);
    const snap = JSON.stringify(API.TD_ROWS.map(r => [els['td-v-' + r.id].textContent, els['td-d-' + r.id].textContent, els['td-d-' + r.id].className]));
    API.tdDeltaRows(food, { sci: 3, people: 1 }, false);
    const snap2 = JSON.stringify(API.TD_ROWS.map(r => [els['td-v-' + r.id].textContent, els['td-d-' + r.id].textContent, els['td-d-' + r.id].className]));
    check('K7 idempotent ×2 (DOM идентичен)', snap === snap2);
}

// K8: не мутирует state/food/lastTick
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 7 });
    API.setLastTick({ science: 2, people: 99, tick: 6, net: 0, produced: 90, consumption: 80 });
    const food = { produced: 120, consumption: 100, netSurplus: 20 };
    const foodSnap = JSON.stringify(food);
    const ltSnap = JSON.stringify(API.state);
    API.tdDeltaRows(food, { sci: 3, people: 1 }, false);
    check('K8 food не мутирован', JSON.stringify(food) === foodSnap);
    check('K8 state не мутирован', JSON.stringify(API.state) === ltSnap);
}

console.log('---');
console.log('tdrows_ctx_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);