// test-render-tickdelta-contract (v12.237, P3 generated): renderTickDelta() orchestration
// — DOM-контракт stalled-toggle (итоговый className, не spy) + lastTick=snapshot в КОНЦЕ
// (v12.87: lastTick = state для следующего тика) + noTick-ветка stalled.
// Gap: tickdelta_render v11.18 — spy на toggle (не итог), ui_throw — throw-path.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, computeFood, renderTickDelta, setLastTick: lt => { lastTick = lt; }, lastTick: () => lastTick, snapshot: (food) => snapshot(food), invalidateTickPanelCache }');
const panel = API.el('tick-panel'); // явное создание (AUTO_IDS lazy — getElementById при первом render)

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// Вспомогательная: stalled-состояние = net<=0 && d.people<=0 && d.sci<=0 (tickMovement)
function setStallState() {
    // p=100, ww=0, pr=0, sci=0 → prod=100=cap? нет: cap=120, prod=min(120, 100×1.0)=100, cons=100×0.8=80? — CONFIG.FOOD.CONSUMPTION_PER=0.8 → cons=80, net=20 > 0!
    // Нужен wall: p=120 (cap): prod=min(120,120)=120, cons=120×0.8=96 → net=24 > 0. Тоже не stalled!
    // stalled требует net<=0: prod<=cons. При p=120 prod=120 cons=96 → net>0.
    // Решение: p=0? prod=0, cons=0 → net=0. Но d.people=0, d.sci=0 → stalled=true.
    // Или: deficit — p=200 > cap=120: prod=120, cons=200×0.8=160 → net=-40 < 0. d=0 → stalled=true.
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 0, priests: 0, science: 0, tick: 5 });
}

// T1: stalled=true → #tick-panel.className содержит 'td-stall'
{
    setStallState(); // p=200 > cap=120 → prod=120, cons=160, net=-40 < 0
    API.setLastTick({ ...API.lastTick() }); // lastTick = текущий (d=0)
    // renderTickDelta: stalled = !noTick && !tickMovement(net, d) → true
    API.renderTickDelta(API.computeFood(), { people: 0, sci: 0 }, false);
    check('T1: stalled=true → #tick-panel.className содержит "td-stall"',
        panel.className.includes('td-stall'));
}

// T2: stalled=false (движение: sci>0) → 'td-stall' снят
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, science: 10, tick: 5 });
    API.setLastTick({ ...API.lastTick(), science: 0 }); // d.sci=10 > 0
    API.renderTickDelta(API.computeFood(), { people: 0, sci: 10 }, false);
    check('T2: stalled=false (sci>0) → "td-stall" снят',
        !panel.className.includes('td-stall'));
}

// T3: noTick=true, движение 0 → stalled=false (условие !noTick)
{
    setStallState(); // p=200 → net=-40
    API.setLastTick({ ...API.lastTick() });
    API.renderTickDelta(API.computeFood(), { people: 0, sci: 0 }, true); // noTick
    check('T3: noTick=true → stalled=false (даже при net<0)',
        !panel.className.includes('td-stall'));
}

// T4: lastTick после renderTickDelta = snapshot(food) — 6 полей 1:1
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    API.setLastTick({ science: 0, people: 0, tick: 0, net: 0, produced: 0, consumption: 0 }); // stale
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    const lt = API.lastTick();
    const expected = API.snapshot(food);
    check('T4: lastTick после renderTickDelta = snapshot(food)',
        lt.science === expected.science && lt.people === expected.people &&
        lt.tick === expected.tick && lt.net === expected.net &&
        lt.produced === expected.produced && lt.consumption === expected.consumption);
}

// T5: lastTick.net === food.netSurplus (не stale)
{
    API.setState({ ...API.DEFAULT(), people: 200, science: 0, tick: 7 });
    const food = API.computeFood(); // net=-40 (deficit)
    API.setLastTick({ science: 0, people: 0, tick: 0, net: 999, produced: 999, consumption: 999 }); // stale
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    check('T5: lastTick.net === food.netSurplus (не stale)',
        API.lastTick().net === food.netSurplus);
}

// T6: throw при отсутствии #tick-panel (регрессия ui_throw, direct)
{
    API.invalidateTickPanelCache(); // v12.530 (task-089): сбросить кэш перед mock-тестом
    const realGE = API.document.getElementById;
    API.document.getElementById = function(id) {
        if (id === 'tick-panel') return null;
        return realGE.call(this, id);
    };
    let threw = false;
    try {
        API.renderTickDelta(API.computeFood(), { people: 0, sci: 0 }, false);
    } catch (e) {
        threw = /нет #tick-panel/.test(e.message);
    }
    API.document.getElementById = realGE;
    API.invalidateTickPanelCache(); // v12.530: сбросить кэш после throw-теста
    check('T6: throw при отсутствии #tick-panel', threw);
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');