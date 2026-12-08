// test-clamproles-boundary: clampRoles (B30/B29: пропорциональный scale, не double-subtract).
// CODING_RULES 4: тест на функцию. Фабрика из test_env.js.
// clampRoles — ЕДИНАЯ точка clamp priests+ww (gameTick + setSlider/unpinFood).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, clampRoles }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: no-op — sum < people (ничего не меняется)
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 20, woodWorkers: 30 });
    API.clampRoles();
    check('T1a: sum<p — no-op (ww=30, pr=20)', API.state().woodWorkers === 30 && API.state().priests === 20);
    API.setState({ ...API.DEFAULT(), people: 100, priests: 50, woodWorkers: 50 });
    API.clampRoles();
    check('T1b: sum=p — no-op (ww=50, pr=50)', API.state().woodWorkers === 50 && API.state().priests === 50);
}

// T2: scale — sum > people (B30: пропорционально, НЕ double-subtract)
// Регрессия из коммента: ww=60/pr=61.2, people=100 — старый код давал pr=120 (sum 178.8).
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 61.2, woodWorkers: 60 });
    API.clampRoles();
    const ww = API.state().woodWorkers, pr = API.state().priests;
    // scale = 100/121.2 = 0.824...; ww = round(60×0.8249) = round(49.49) = 50 (v12.117: floor → round)
    check('T2a: scale — ww=round(60×100/121.2)=50', ww === 50);
    check('T2b: scale — pr=max(0, p-ww)=50', pr === 50);
    check('T2c: scale — sum(ww+pr)=p (100)', ww + pr === 100);
}

// T3: edge — people=0
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 5, woodWorkers: 7 });
    API.clampRoles();
    check('T3a: p=0 — ww=0 (floor(7×0))', API.state().woodWorkers === 0);
    check('T3b: p=0 — pr=0 (max(0, 0-0))', API.state().priests === 0);
}

// T4: edge — ww=0, pr > people (scale только priests)
{
    API.setState({ ...API.DEFAULT(), people: 40, priests: 90, woodWorkers: 0 });
    API.clampRoles();
    check('T4a: ww=0 — ww остаётся 0', API.state().woodWorkers === 0);
    check('T4b: ww=0 — pr=p (40)', API.state().priests === 40);
}

// T5: overflow большой — ww scale до 0, pr = p
{
    API.setState({ ...API.DEFAULT(), people: 10, priests: 100, woodWorkers: 100 });
    API.clampRoles();
    const ww = API.state().woodWorkers, pr = API.state().priests;
    check('T5a: overflow — ww=floor(100×10/200)=5', ww === 5);
    check('T5b: overflow — pr=p-ww=5', pr === 5);
    check('T5c: overflow — sum=p', ww + pr === 10);
}

// T6: idempotent после scale — 2-й вызов = no-op (regression B30: sum не растёт)
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 61.2, woodWorkers: 60 });
    API.clampRoles();
    const ww1 = API.state().woodWorkers, pr1 = API.state().priests;
    API.clampRoles();
    check('T6a: idempotent — 2-й вызов no-op (ww=' + ww1 + ', pr=' + pr1 + ')',
        API.state().woodWorkers === ww1 && API.state().priests === pr1);
    check('T6b: idempotent — sum=p', ww1 + pr1 === 100);
}

// T7: точность round — ww×scale дробный → round (v12.117: floor → round)
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 0, woodWorkers: 99 });
    // sum=99 < 100 → no-op. Берём overflow: pr=1, ww=99 → sum=100 no-op.
    API.setState({ ...API.DEFAULT(), people: 99, priests: 1, woodWorkers: 99 });
    // sum=100 > 99; scale=99/100; ww=round(99×0.99)=round(98.01)=98; pr=99-98=1
    API.clampRoles();
    check('T7a: round — ww=round(99×99/100)=98', API.state().woodWorkers === 98);
    check('T7b: round — pr=p-ww=1', API.state().priests === 1);
}

// T8: отрицательные роли (CR7) — edge case, ww=-10, pr=20
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: -10, priests: 20 });
    API.clampRoles();
    // total = 10 <= 100 → no-op (отрицательные не вызывают overflow)
    check('T8a: negative ww=-10, pr=20 → no-op (total<=p)', 
        API.state().woodWorkers === -10 && API.state().priests === 20);
}

// T9: NaN guard (CR8) — ww=NaN
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: NaN, priests: 20 });
    API.clampRoles();
    // NaN + 20 = NaN, NaN > 100 = false → no-op
    check('T9a: NaN ww → no-op (NaN comparison false)', 
        isNaN(API.state().woodWorkers) && API.state().priests === 20);
}

// T10: purity (CR10) — clamp mutates только ww/pr, не people
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 80, priests: 60 });
    const peopleBefore = API.state().people;
    API.clampRoles();
    check('T10a: purity — people не мутируется', 
        API.state().people === peopleBefore);
}

process.exit(failures ? 1 : 0);
