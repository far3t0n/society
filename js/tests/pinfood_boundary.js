// v12.273 (test-pinfood-boundary): прямые boundary-тесты pinFood() (js/sliders.js:118).
// P3: сгенерированная таска — pinFood() 0 direct unit-покрытия (только transitively
// через setslider_boundary T6: setState(ww=40,pr=30) → pinFood → ww=0,pr=0).
const { makeAPI } = require('./test_env');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, pinFood, DEFAULT: () => DEFAULT_STATE, saveState, updateUI, setSaveState: f => { saveState = f; }, setUpdateUI: f => { updateUI = f; } }');

function check(label, cond, extra) {
    console.log((cond ? 'PASS: ' : 'FAIL: ') + label + (extra ? ' (' + extra + ')' : ''));
    if (!cond) process.exitCode = 1;
}

function reset() {
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
}

// === B1: pinFood при ww=50, pr=30 → ww=0, pr=0 ===
console.log('=== B1: pinFood clears ww/pr ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 30 });
API.pinFood();
check('B1: ww=0 after pinFood', API.state().woodWorkers === 0, `ww=${API.state().woodWorkers}`);
check('B1: pr=0 after pinFood', API.state().priests === 0, `pr=${API.state().priests}`);
check('B1: people=100 unchanged', API.state().people === 100, `p=${API.state().people}`);

// === B2: pinFood при ww=0, pr=0 (уже pinned) → no-op ===
console.log('=== B2: pinFood already pinned → no-op ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
const before2 = { ...API.state() };
API.pinFood();
check('B2: ww=0 (unchanged)', API.state().woodWorkers === 0);
check('B2: pr=0 (unchanged)', API.state().priests === 0);
check('B2: people=100 (unchanged)', API.state().people === 100);
check('B2: state structurally identical', JSON.stringify(before2) === JSON.stringify(API.state()));

// === B3: pinFood при people=100 → people не трогает ===
console.log('=== B3: pinFood does not modify people ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 40, priests: 20 });
const peopleBefore3 = API.state().people;
API.pinFood();
check('B3: people unchanged after pinFood', API.state().people === peopleBefore3, `p=${API.state().people}`);

// === B4: pinFood при people=0 → ww=0, pr=0 (guard) ===
console.log('=== B4: pinFood at people=0 ===');
reset();
API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0, priests: 0 });
API.pinFood();
check('B4: ww=0 at people=0', API.state().woodWorkers === 0);
check('B4: pr=0 at people=0', API.state().priests === 0);
check('B4: people=0 unchanged', API.state().people === 0);

// === B5: pinFood idempotent ×2 ===
console.log('=== B5: pinFood idempotent ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
API.pinFood();
const after5 = { ...API.state() };
API.pinFood(); // repeat
check('B5: ww=0 after 2nd pinFood', API.state().woodWorkers === 0);
check('B5: pr=0 after 2nd pinFood', API.state().priests === 0);
check('B5: people=100 after 2nd pinFood', API.state().people === 100);
check('B5: state identical after 2nd call', JSON.stringify(after5) === JSON.stringify(API.state()));

// === B6: pinFood не мутирует other state (science, tick, etc) ===
console.log('=== B6: pinFood preserves other state ===');
reset();
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 15, science: 42, tick: 7, runSci: 100, literacyLevel: 3, territoryLevel: 2, yieldLevel: 5 });
const before6 = { ...API.state() };
API.pinFood();
const after6 = API.state();
check('B6: science unchanged', after6.science === before6.science, `sci=${after6.science}`);
check('B6: tick unchanged', after6.tick === before6.tick, `tick=${after6.tick}`);
check('B6: runSci unchanged', after6.runSci === before6.runSci, `runSci=${after6.runSci}`);
check('B6: literacyLevel unchanged', after6.literacyLevel === before6.literacyLevel);
check('B6: territoryLevel unchanged', after6.territoryLevel === before6.territoryLevel);
check('B6: yieldLevel unchanged', after6.yieldLevel === before6.yieldLevel);

// === B7: pinFood → saveState вызван ===
console.log('=== B7: pinFood calls saveState ===');
reset();
let saveCalled = 0;
API.setSaveState(() => { saveCalled++; });
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
API.pinFood();
check('B7: saveState called once', saveCalled === 1, `calls=${saveCalled}`);

// === B8: pinFood → updateUI вызван ===
console.log('=== B8: pinFood calls updateUI ===');
reset();
let updateCalled = 0;
API.setUpdateUI(() => { updateCalled++; });
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, priests: 5 });
API.pinFood();
check('B8: updateUI called once', updateCalled === 1, `calls=${updateCalled}`);

console.log('=== test-pinfood-boundary: done ===');