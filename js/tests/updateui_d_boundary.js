// test-updateui-d-boundary (v12.95): d-объект updateUI — fresh/tick/kill/noTick.
// d = { sci, people } — единая точка в updateUI (v12.88 refactor-tickdelta-dup):
// d.people = state.people - lastTick.people, d.sci = state.science - lastTick.science.
// Контракт v12.87: snapshot() пишется в КОНЦЕ renderTickDelta (каждый updateUI,
// в т.ч. noTick) → lastTick = state на момент рендера. d ≠ 0 только в МОМЕНТ
// gameTick (tickFood/tickScience мутируют state ДО updateUI, snapshot — после).
// Тесты проверяют d через UI (td-d-people/td-d-sci/people-d) — прокси d-значений.
// fmtSigned → fmtTick → .toFixed(DECIMALS_TICK=2) (v11.90).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, ui: updateUI, lastTick: () => lastTick, DEFAULT: () => DEFAULT_STATE, cap: foodCapSlots, sciRate: scienceRate, EPS: () => CONFIG.UI.EPSILON, fmtSigned }');
const els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const fmt = (v) => API.fmtSigned(v);
// d=0 в UI: noTick → '', tick → '—' (v12.92). Оба = "Δ нет".
const isZero = (txt) => txt === '' || txt === '—';

// T1: fresh state (lastTick=fresh: snapshot=state) → d.people=0, d.sci=0.
{
    API.setState({ ...API.DEFAULT(), people: 50 });
    API.ui(); // snapshot = state (p=50, sci=0)
    API.ui(); // d = state - snapshot = 0
    check('T1 fresh: d.people=0 (td-d-people)', isZero(els['td-d-people'].textContent));
    check('T1 fresh: d.people=0 (people-d)', isZero(els['people-d'].textContent));
    check('T1 fresh: d.sci=0 (td-d-sci)', els['td-d-sci'].textContent === '');
    check('T1 fresh: snapshot в sync (lastTick.tick = state.tick)', API.lastTick().tick === API.state().tick);
}

// T2: tick с net>0 (p=110, lit=10: produced=120, cons=110, net=10, growth≈1.1) → d.people > 0.
{
    API.setState({ ...API.DEFAULT(), people: 110, literacyLevel: 10 });
    API.ui(); // snapshot = state (p=110)
    API.tick(); // gameTick: state мутирует ДО updateUI → d = new - 110 > 0
    check('T2 tick: people выросло (setup)', API.state().people > 110);
    const dPeople = API.state().people - 110;
    check('T2 tick: d.people > 0 → td-d-people = ' + fmt(dPeople), els['td-d-people'].textContent === fmt(dPeople));
    check('T2 tick: d.people > 0 → people-d = ' + fmt(dPeople), els['people-d'].textContent === fmt(dPeople));
}

// T3: tick с deficit (p=200 > cap=120: deficit=80 → kill=80, net=0, no growth) → d.people < 0.
{
    API.setState({ ...API.DEFAULT(), people: 200 });
    API.ui(); // snapshot = state (p=200)
    API.tick();
    check('T3 kill: people упало (setup)', API.state().people < 200);
    const dPeople = API.state().people - 200;
    check('T3 kill: d.people < 0 → td-d-people = ' + fmt(dPeople), els['td-d-people'].textContent === fmt(dPeople));
    check('T3 kill: d.people < 0 → people-d = ' + fmt(dPeople), els['people-d'].textContent === fmt(dPeople));
}

// T4: tick (priests=5, p=100 → scienceRate=BASE+1+5×mult×1) → d.sci > 0.
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили (не было deficit),
// нужен surplus: ww=20, terr=1 → cap=170, foodLabor = 100-20-5 = 75, stickCons=min(80,100,170)=80,
// rawLabor = 75 + 80/3 = 101.67 > 100 → produced=101.67, net=1.67 > 0 → жрецы выживают, science +5.
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 5, territoryLevel: 1 });
    API.ui(); // snapshot = state
    const rate = API.sciRate();
    API.tick();
    check('T4 tick: d.sci > 0 → td-d-sci = +' + rate, els['td-d-sci'].textContent === '+' + rate);
}

// T5: noTick (updateUI без тика) → d.people = d.sci = 0.
// Контракт v12.87: snapshot перезаписан в конце renderTickDelta → lastTick = state → d = 0.
{
    API.setState({ ...API.DEFAULT(), people: 110, literacyLevel: 10 });
    API.ui(); // snapshot = state
    API.tick(); // tick → d ≠ 0 в моменте
    const pAfterTick = API.state().people;
    check('T5 pre: d.people > 0 (td-d-people = ' + fmt(pAfterTick - 110) + ')',
        els['td-d-people'].textContent === fmt(pAfterTick - 110));
    API.ui(); // noTick: state не мутирует, snapshot = state → d = 0
    check('T5 noTick: d.people=0 (td-d-people)', isZero(els['td-d-people'].textContent));
    check('T5 noTick: d.people=0 (people-d)', isZero(els['people-d'].textContent));
    check('T5 noTick: d.sci=0 (td-d-sci)', els['td-d-sci'].textContent === '');
}

// T6: d.people integer (v12.179 fix-people-fractional: growth≈1.1 → floor 1 → p=111).
{
    API.setState({ ...API.DEFAULT(), people: 110, literacyLevel: 10 });
    API.ui(); // snapshot = state
    API.tick();
    check('T6: people integer (setup, =111)', API.state().people === 111);
    const dPeople = API.state().people - 110;
    check('T6: d.people = ' + dPeople + ' → td-d-people = ' + fmt(dPeople), els['td-d-people'].textContent === fmt(dPeople));
}

// T7: два тика подряд — d не stale (каждый тик: fresh state - snapshot предыдущего).
{
    API.setState({ ...API.DEFAULT(), people: 110, literacyLevel: 10 });
    API.ui(); // snapshot = state
    API.tick();
    const d1 = els['td-d-people'].textContent;
    const p1 = API.state().people;
    API.tick();
    const d2 = els['td-d-people'].textContent;
    check('T7: d1 = ' + fmt(p1 - 110) + ' (первый тик)', d1 === fmt(p1 - 110));
    const d2Exp = API.state().people - p1;
    check('T7: d2 = ' + fmt(d2Exp) + ' (не stale, fresh Δ)', d2 === fmt(d2Exp));
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
