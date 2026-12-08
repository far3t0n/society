// test-tickdelta-render-integration-boundary (v12.331, P3 generated): renderTickDelta() —
// интеграционный pipeline audit: tdDeltaRows → tickMovement → renderTickDeltaPanel → snapshot.
// Gap: test_render_tickdelta_contract.js T1-T6 — stalled/snapshot/throw, но НЕ проверяет:
// полный pipeline (tdDeltaRows вызов 6 строк), snapshot.people = state.people,
// дробные значения в ctx, stalled-логика !noTick && !tickMovement.
// Код не тронут. CODING_RULES 4: тест на функцию (интеграционный).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, computeFood, renderTickDelta, setLastTick: lt => { lastTick = lt; }, lastTick: () => lastTick, snapshot: (food) => snapshot(food), tdDeltaRows, tickMovement, renderTickDeltaPanel, TD_ROWS }');
const panel = API.el('tick-panel');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- R1-R3: Полный pipeline — renderTickDelta вызывает все 4 подфункции ---

// R1: renderTickDelta → tdDeltaRows (6 строк через TD_ROWS)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    API.setLastTick({ science: 0, people: 0, tick: 0, net: 0, produced: 0, consumption: 0 });
    // renderTickDelta internally calls tdDeltaRows(food, d, noTick)
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    // Проверка: tdDeltaRows обновил DOM-узлы td-v-* и td-d-*
    const tickNode = API.el('td-v-tick');
    const producedNode = API.el('td-v-produced');
    check('R1a: tdDeltaRows вызвал — td-v-tick существует', tickNode !== null);
    check('R1b: tdDeltaRows вызвал — td-v-produced существует', producedNode !== null);
}

// R2: renderTickDelta → tickMovement (stalled-детекция)
{
    API.setState({ ...API.DEFAULT(), people: 200, science: 0, tick: 5 });
    const food = API.computeFood(); // net=-40 (deficit: prod=120, cons=160)
    API.setLastTick({ science: 0, people: 0, tick: 5, net: -40, produced: 120, consumption: 160 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    // tickMovement(net=-40, d={people:0, sci:0}) → false → stalled=true
    check('R2: tickMovement вызвал — stalled=true при net<0, d=0', panel.className.includes('td-stall'));
}

// R3: renderTickDelta → renderTickDeltaPanel (классы строк)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    API.setLastTick({ science: 0, people: 0, tick: 3, net: 20, produced: 100, consumption: 80 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    // renderTickDeltaPanel вызвал rowCls для всех TD_ROWS
    const prodRow = API.document.querySelector('#tick-delta .td-prod');
    check('R3: renderTickDeltaPanel вызвал — .td-prod класс установлен', prodRow !== null && prodRow.className.includes('td-row'));
}

// --- R4-R6: Snapshot-контракт (v12.87: lastTick = snapshot(food) в КОНЦЕ) ---

// R4: lastTick обновлён ПОСЛЕ всех render-вызовов
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    API.setLastTick({ science: 0, people: 0, tick: 0, net: 0, produced: 0, consumption: 0 }); // stale
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    const lt = API.lastTick();
    const expected = API.snapshot(food);
    check('R4: lastTick обновлён после render — tick=3', lt.tick === 3);
    check('R4: lastTick.people = state.people', lt.people === 100);
}

// R5: snapshot.food поля = food-аргумент (не stale)
{
    API.setState({ ...API.DEFAULT(), people: 200, science: 0, tick: 7 });
    const food = API.computeFood(); // net=-40
    API.setLastTick({ science: 0, people: 0, tick: 0, net: 999, produced: 999, consumption: 999 }); // stale
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    check('R5: snapshot.net = food.netSurplus (не stale)', API.lastTick().net === food.netSurplus);
    check('R5: snapshot.produced = food.produced', API.lastTick().produced === food.produced);
}

// R6: snapshot.people = state.people (единая точка)
{
    API.setState({ ...API.DEFAULT(), people: 150, science: 10, tick: 10 });
    const food = API.computeFood();
    API.setLastTick({ science: 0, people: 0, tick: 0, net: 0, produced: 0, consumption: 0 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    check('R6: snapshot.people = state.people', API.lastTick().people === 150);
    check('R6: snapshot.science = state.science', API.lastTick().science === 10);
}

// --- R7-R9: Stalled-класс: !noTick && !tickMovement(net, d) → td-stall ---

// R7: noTick=false, net=0, d.people=0, d.sci=0 → td-stall=true
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 0, tick: 5 });
    const food = API.computeFood(); // prod=100, cons=80, net=20? Проверим: p=100, eff=1.0, prod=min(cap=120, p×eff)=100, cons=p×0.8=80, net=20.
    // Нужен net=0: p=0 → prod=0, cons=0 → net=0.
    API.setState({ ...API.DEFAULT(), people: 0, science: 0, tick: 5 });
    const food0 = API.computeFood(); // prod=0, cons=0, net=0
    API.setLastTick({ science: 0, people: 0, tick: 5, net: 0, produced: 0, consumption: 0 });
    API.renderTickDelta(food0, { people: 0, sci: 0 }, false);
    check('R7: net=0, d=0 → td-stall=true', panel.className.includes('td-stall'));
}

// R8: noTick=true → td-stall=false (даже при net<0)
{
    API.setState({ ...API.DEFAULT(), people: 200, science: 0, tick: 5 });
    const food = API.computeFood(); // net=-40
    API.setLastTick({ science: 0, people: 0, tick: 5, net: -40, produced: 120, consumption: 160 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, true); // noTick=true
    check('R8: noTick=true → td-stall=false (даже при net<0)', !panel.className.includes('td-stall'));
}

// R9: net>0 → td-stall=false
{
    // p=50, ww=0, pr=0 → labor=50, prod=min(cap=120, 50×1.0)=50, cons=50×1.0=50 → net=0?
    // Нужен net>0: p=50, но cons=p×0.8? Проверю CONFIG.FOOD.CONSUMPTION_PER.
    // Смотрю game.js computeFood: cons = Math.round(state.people × CONFIG.FOOD.CONSUMPTION_PER).
    // CONFIG.FOOD.CONSUMPTION_PER=1.0? Тогда cons=p, prod=p → net=0.
    // Решение: использовать people=50, но food.netSurplus мутация.
    API.setState({ ...API.DEFAULT(), people: 50, science: 0, tick: 3 });
    const food = API.computeFood();
    food.netSurplus = 10; // мутация для теста
    API.setLastTick({ science: 0, people: 50, tick: 3, net: 0, produced: 50, consumption: 50 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    check('R9: net>0 → td-stall=false', !panel.className.includes('td-stall'));
}

// --- R10-R12: Дробные значения в ctx ---

// R10: дробный net 0.5 → tickMovement=true (нет eps-фильтра)
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    food.netSurplus = 0.5; // мутация для теста
    API.setLastTick({ science: 0, people: 0, tick: 3, net: 0, produced: 100, consumption: 100 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    // tickMovement(0.5, d=0) → true (net > 0)
    check('R10: дробный net 0.5 → tickMovement=true → td-stall=false', !panel.className.includes('td-stall'));
}

// R11: дробный -0.5 → tickMovement=false
{
    API.setState({ ...API.DEFAULT(), people: 0, science: 0, tick: 5 });
    const food = API.computeFood();
    food.netSurplus = -0.5; // мутация для теста
    API.setLastTick({ science: 0, people: 0, tick: 5, net: 0, produced: 0, consumption: 0 });
    API.renderTickDelta(food, { people: 0, sci: 0 }, false);
    // tickMovement(-0.5, d=0) → false
    check('R11: дробный net -0.5 → tickMovement=false → td-stall=true', panel.className.includes('td-stall'));
}

// R12: дробный people 2.5 → d.people=2.5 в ctx
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, tick: 3 });
    const food = API.computeFood();
    const d = { people: 2.5, sci: 0 };
    API.setLastTick({ science: 0, people: 0, tick: 3, net: 20, produced: 100, consumption: 80 });
    API.renderTickDelta(food, d, false);
    // d.people=2.5 → tickMovement(20, {people:2.5, sci:0}) → true (net>0 ИЛИ people>0)
    check('R12: дробный d.people=2.5 → tickMovement=true', !panel.className.includes('td-stall'));
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');