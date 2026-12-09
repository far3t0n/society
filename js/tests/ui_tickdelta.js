// test-ui-tickdelta: рендер Δ за тик — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, lastTick: () => lastTick, DEFAULT: () => DEFAULT_STATE, updateUI }');
const __els = API.__els;
const document = API.document;


let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// v12.680 (task 179 fix): priests отнимают foodLabor. p=100 pr=5 ww=0 → foodLabor=95,
// rawLabor=95 < 100 → deficit=5 → priests убиты → sci=0.
API.setState({ ...API.DEFAULT(), people: 100, priests: 5 });

// tick → Δ sci = Δ за тик (gameTick сам рендерит; тест не дёргает updateUI — паттерн реального цикла)
// Чтобы жрецы выжили и science копился: ww=10, terr=1, lit=5 → foodLabor=89, stickCons=40,
// rawLabor=89×1.05+40/3×1.05=112.7 > 100 → surplus, жрецы живут.
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 5, woodWorkers: 10, territoryLevel: 1, literacyLevel: 5 });
    const sciBefore = API.state().science;
    API.tick();
    const d = API.state().science - sciBefore;
    check('tick: td-d-sci = Δ за тик (priests=5, ww=10, terr=1, lit=5)', __els['td-d-sci'].textContent === '+' + d);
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

// нет роста → people-d — (v12.92: тире, не пустота). 2 тика: sci дельта ≠ 0, people дельта = 0.
// v12.680 (task 179 fix): нужно состояние без surplus — p=cap (wall) или net=0.
API.setState({ ...API.DEFAULT(), people: 120 }); // p=cap → net=0 → no growth
API.tick();
API.tick();
check('no growth: people-d — (v12.92)', __els['people-d'].textContent === '—');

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
// v12.33: boundary B1-B3 (net=0, negative, large) — render через API.updateUI (food fresh в updateUI)
{
    // B1: net=0 — produced = consumption → td-v-net = "0", Δ-cell пуст (нет +0)
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.updateUI();
    check('B1: net=0: td-v-net = "0"', __els['td-v-net'].textContent === '0');
    check('B1: net=0: td-d-net — (v12.93: zero-бейдж, нет +0)', __els['td-d-net'].textContent === '—');
}

// B2: negative net — p=130 > cap=120 → produced=120, cons=130, net=-10
{
    API.setState({ ...API.DEFAULT(), people: 130 });
    API.updateUI();
    check('B2: net<0: td-v-net = "-10"', __els['td-v-net'].textContent === '-10');
    check('B2: net<0: td-d-net пуст (нет дельты без тика)', __els['td-d-net'].textContent === '');
    const row = document.querySelector('#tick-delta .td-net');
    check('B2: net<0: row td-net = neg', row && row.className.indexOf('neg') !== -1);
}

// B3: large net — 40 тиков growth (p=10 → ~160) → net=cap-cons = 120-160 = -40? нет: cap=120, cons=160 → net=-40.
// Нужен LARGE POSITIVE: cap 120, cons=people → net=120-people. large positive при people=10: 110.
// produced = min(cap, people*eff) = min(120, 10) = 10. Значит net = 10-10 = 0. Тест B3 сломан:
// large net невозможен при eff=1 (produced = people → net=0 всегда).
// Fix: large = fmtSigned для отрицательных (B2 покрывает) — B3 заменяем на check fmtSigned формат:
// td-v-net = "-40" (нет 2dp) при p=160 (over cap → net = 120-160 = -40).
{
    API.setState({ ...API.DEFAULT(), people: 160 });
    API.updateUI();
    check('B3: large |net|: td-v-net = "-40" (fmtSigned, целое, нет 2dp)', __els['td-v-net'].textContent === '-40');
    check('B3: large |net|: td-d-net пуст (нет дельты без тика)', __els['td-d-net'].textContent === '');
}
