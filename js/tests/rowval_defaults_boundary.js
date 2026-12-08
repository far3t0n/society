// test-rowval-defaults-boundary (P3 generated): ROW_VAL_DEFAULTS (js/tickdelta.js, v12.389 refactor-rowval-map)
// — прямые unit-тесты структуры таблицы default-значений rowVal().
// Gap: rowVal() покрыт (tickrowval_boundary R1-R6 — поведение), но структура ROW_VAL_DEFAULTS
// (6 записей × поля noTick/fromDelta/fromFood/tick) не проверялась напрямую.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ rowVal, TD_ROWS, ROW_VAL_DEFAULTS }');

let failures = 0;
function check(name, cond, extra) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (cond ? '' : '  [got: ' + extra + ']'));
    if (!cond) failures++;
}

const R = API.ROW_VAL_DEFAULTS;

// S1: объект с ровно 6 ключами (1:1 TD_ROWS ids)
{
    const keys = Object.keys(R);
    check('S1: 6 ключей', keys.length === 6, keys.length);
    check('S1: ключи = produced/consumption/tick/net/sci/people',
        JSON.stringify(keys.sort()) === JSON.stringify(['consumption', 'net', 'people', 'produced', 'sci', 'tick']), keys.join(','));
    check('S1b: ключи 1:1 с TD_ROWS ids',
        JSON.stringify(keys.slice().sort()) === JSON.stringify(API.TD_ROWS.map(r => r.id).sort()));
}

// S2: produced — { noTick: 0, tick: 1 }
{
    check('S2: produced.noTick=0', R.produced.noTick === 0, R.produced.noTick);
    check('S2: produced.tick=1', R.produced.tick === 1, R.produced.tick);
    check('S2: produced — без fromDelta/fromFood', R.produced.fromDelta === undefined && R.produced.fromFood === undefined);
}

// S3: consumption — { noTick: 0, tick: -1 }
{
    check('S3: consumption.noTick=0', R.consumption.noTick === 0, R.consumption.noTick);
    check('S3: consumption.tick=-1', R.consumption.tick === -1, R.consumption.tick);
    check('S3: consumption — без fromDelta/fromFood', R.consumption.fromDelta === undefined && R.consumption.fromFood === undefined);
}

// S4: tick — { noTick: 0, fromDelta: 'tick' }
{
    check('S4: tick.noTick=0', R.tick.noTick === 0, R.tick.noTick);
    check('S4: tick.fromDelta="tick"', R.tick.fromDelta === 'tick', R.tick.fromDelta);
    check('S4: tick — без fromFood/tick-поля', R.tick.fromFood === undefined && R.tick.tick === undefined);
}

// S5: net — { fromFood: 'netSurplus' } (единственная fromFood-запись, без noTick)
{
    check('S5: net.fromFood="netSurplus"', R.net.fromFood === 'netSurplus', R.net.fromFood);
    check('S5: net — без noTick (live при noTick, факт R2 tickrowval)', R.net.noTick === undefined);
    check('S5: net — без fromDelta/tick', R.net.fromDelta === undefined && R.net.tick === undefined);
}

// S6: sci/people — { fromDelta: 'sci' } / { fromDelta: 'people' }
{
    check('S6: sci.fromDelta="sci"', R.sci.fromDelta === 'sci', R.sci.fromDelta);
    check('S6: people.fromDelta="people"', R.people.fromDelta === 'people', R.people.fromDelta);
    check('S6: sci/people — без noTick/fromFood (live при noTick)',
        R.sci.noTick === undefined && R.sci.fromFood === undefined && R.people.noTick === undefined && R.people.fromFood === undefined);
}

// S7: значения — только number/string (не null/undefined/function)
{
    let bad = [];
    for (const [id, spec] of Object.entries(R)) {
        for (const [field, v] of Object.entries(spec)) {
            if (typeof v !== 'number' && typeof v !== 'string') bad.push(id + '.' + field + '=' + String(v));
        }
    }
    check('S7: все значения number/string', bad.length === 0, bad.join(','));
}

// S8: idempotent — Object.keys/структура не мутируются вызовами
{
    const before = JSON.stringify(R);
    API.rowVal(API.TD_ROWS[0], {}, { tick: 1 }, false);
    API.rowVal(API.TD_ROWS.find(r => r.id === 'net'), { netSurplus: 5 }, {}, false);
    check('S8: ROW_VAL_DEFAULTS не мутирован вызовами rowVal', JSON.stringify(R) === before);
    check('S8: keys×2 идентичны', JSON.stringify(Object.keys(R)) === JSON.stringify(Object.keys(R)));
}

// S9: интеграция — спецификации таблицы реализуют поведение rowVal (contract 1:1)
{
    const d = { sci: 0.5, people: 2, tick: 3 };
    const food = { produced: 8, consumption: 6, netSurplus: 2 };
    const row = (id) => API.TD_ROWS.find(r => r.id === id);
    check('S9: produced noTick=true → 0 (spec.noTick)', API.rowVal(row('produced'), food, d, true) === R.produced.noTick);
    check('S9: consumption noTick=true → 0 (spec.noTick)', API.rowVal(row('consumption'), food, d, true) === R.consumption.noTick);
    check('S9: tick noTick=false → d.tick (spec.fromDelta)', API.rowVal(row('tick'), food, d, false) === d[R.tick.fromDelta]);
    check('S9: net → food.netSurplus (spec.fromFood)', API.rowVal(row('net'), food, d, false) === food[R.net.fromFood]);
    check('S9: sci → d.sci (spec.fromDelta)', API.rowVal(row('sci'), food, d, false) === d[R.sci.fromDelta]);
    check('S9: people → d.people (spec.fromDelta)', API.rowVal(row('people'), food, d, false) === d[R.people.fromDelta]);
}

console.log('---');
console.log('rowval_defaults_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);