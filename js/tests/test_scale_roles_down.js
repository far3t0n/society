// v12.610 (task 255): unit-тесты scaleRolesDown — proportional scaling priests+ww.
// Покрыто: (1) proportional scaling, (2) edge cases, (3) интеграция с clampRoles().
const { makeAPI } = require('./test_env.js');

// makeAPI с явным экспортом scaleRolesDown и clampRoles
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, scaleRolesDown, clampRoles }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === 1. Proportional scaling (основной кейс) ===
{
    API.setState({ ...API.DEFAULT(), people: 50, priests: 30, woodWorkers: 40 });
    API.scaleRolesDown();
    const ww = API.state().woodWorkers, pr = API.state().priests;
    // scale = 50/70 = 0.714...; ww = round(40×0.714) = round(28.57) = 29
    check('T1a: proportional — ww=round(40×50/70)=29', ww === 29);
    check('T1b: proportional — pr=max(0, p-ww)=21', pr === 21);
    check('T1c: proportional — sum(ww+pr)=p (50)', ww + pr === 50);
}

// === 2. Edge case: people < ww ===
{
    API.setState({ ...API.DEFAULT(), people: 10, priests: 5, woodWorkers: 20 });
    API.scaleRolesDown();
    const ww = API.state().woodWorkers, pr = API.state().priests;
    // scale = 10/25 = 0.4; ww = round(20×0.4) = 8
    check('T2a: p<ww — ww=round(20×10/25)=8', ww === 8);
    check('T2b: p<ww — pr=max(0, 10-8)=2', pr === 2);
    check('T2c: p<ww — sum=p (10)', ww + pr === 10);
}

// === 3. Edge case: people > ww (но priests+ww > people) ===
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 20, woodWorkers: 90 });
    API.scaleRolesDown();
    const ww = API.state().woodWorkers, pr = API.state().priests;
    // scale = 100/110 = 0.909...; ww = round(90×0.909) = round(81.8) = 82
    check('T3a: p>ww — ww=round(90×100/110)=82', ww === 82);
    check('T3b: p>ww — pr=max(0, 100-82)=18', pr === 18);
    check('T3c: p>ww — sum=p (100)', ww + pr === 100);
}

// === 4. Edge case: people = ww (но priests > 0) ===
{
    API.setState({ ...API.DEFAULT(), people: 30, priests: 20, woodWorkers: 30 });
    API.scaleRolesDown();
    const ww = API.state().woodWorkers, pr = API.state().priests;
    // scale = 30/50 = 0.6; ww = round(30×0.6) = 18
    check('T4a: p=ww — ww=round(30×30/50)=18', ww === 18);
    check('T4b: p=ww — pr=max(0, 30-18)=12', pr === 12);
    check('T4c: p=ww — sum=p (30)', ww + pr === 30);
}

// === 5. Edge case: ww=0, только priests ===
{
    API.setState({ ...API.DEFAULT(), people: 25, priests: 60, woodWorkers: 0 });
    API.scaleRolesDown();
    check('T5a: ww=0 — ww остаётся 0', API.state().woodWorkers === 0);
    check('T5b: ww=0 — pr=p (25)', API.state().priests === 25);
}

// === 6. Edge case: priests=0, только ww ===
{
    API.setState({ ...API.DEFAULT(), people: 15, priests: 0, woodWorkers: 50 });
    API.scaleRolesDown();
    check('T6a: pr=0 — pr остаётся 0', API.state().priests === 0);
    check('T6b: pr=0 — ww=p (15)', API.state().woodWorkers === 15);
}

// === 7. Интеграция с clampRoles (вызов scale при overflow) ===
{
    API.setState({ ...API.DEFAULT(), people: 40, priests: 25, woodWorkers: 35 });
    API.clampRoles(); // sum=60 > people=40 → scale
    const ww = API.state().woodWorkers, pr = API.state().priests;
    check('T7a: clamp triggers scale — sum=p (40)', ww + pr === 40);
    check('T7b: clamp triggers scale — ww<=people', ww <= 40);
    check('T7c: clamp triggers scale — pr<=people', pr <= 40);
}

// === 8. Интеграция: clamp NO-OP при sum < people ===
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 20, woodWorkers: 30 });
    API.clampRoles(); // sum=50 < people=100 → no-op
    check('T8a: clamp no-op — ww не меняется (30)', API.state().woodWorkers === 30);
    check('T8b: clamp no-op — pr не меняется (20)', API.state().priests === 20);
}

// === Итог ===
console.log('\n' + (failures === 0 ? 'PASS' : 'FAIL') + ': ' + (failures === 0 ? 'all tests passed' : failures + ' failures'));
process.exit(failures);