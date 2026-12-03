// test-ui-tickdelta: рендер Δ за тик — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, lastTick: () => lastTick, DEFAULT: () => DEFAULT_STATE, updateUI }');
const __els = API.__els;


let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

API.setState({ ...API.DEFAULT(), people: 100, priests: 5 });

// tick → Δ sci = Δ за тик (gameTick сам рендерит; тест не дёргает updateUI — паттерн реального цикла)
{
    const sciBefore = API.state().science;
    API.tick();
    const d = API.state().science - sciBefore;
    check('tick: td-d-sci = Δ за тик (priests=5)', __els['td-d-sci'].textContent === '+' + d);
    check('tick: snapshot в sync (lastTick.tick === state.tick)', API.lastTick().tick === API.state().tick);
}

// 2-й тик: дельта обновляется (не stale — snapshot перезаписан)
{
    const s = API.state().science;
    API.tick();
    const d = API.state().science - s;
    check('tick 2: td-d-sci обновляется (не stale)', __els['td-d-sci'].textContent === '+' + d);
}

// noTick: updateUI без тика → Δ-ячейки пустые (snapshot stale — ложные дельты не рисуем)
{
    API.updateUI();
    check('noTick: td-d-sci пуст после updateUI без тика', __els['td-d-sci'].textContent === '');
    check('noTick: td-d-people пуст после updateUI без тика', __els['td-d-people'].textContent === '');
}

// нет роста → people-d пуст
check('no growth: people-d пуст', __els['people-d'].textContent === '');

// монотонность: 5 тиков — sci только растёт, люди >= 0
{
    let prevSci = API.state().science, ok = true;
    for (let i = 0; i < 5; i++) {
        API.tick();
        if (API.state().science < prevSci || API.state().people < 0) ok = false;
        prevSci = API.state().science;
    }
    check('5 тиков: sci монотонно, люди >= 0', ok);
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');