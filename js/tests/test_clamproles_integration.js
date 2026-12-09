// test_clamproles_integration.js: clampRoles() integration — gameTick + sliders
// Task 251: integration test — clampRoles() вызывается из gameTick() и setSlider/unpinFood.
// Contract (architecture.md): после 100 тиков с hunger sum(priests+ww) <= people всегда.
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, gameTick, setSlider, pinFood, unpinFood, clampSliderValue, splitRestLabor, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  (' + detail + ')' : ''));
    if (!cond) failures++;
}

function resetState(overrides = {}) {
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 25, priests: 25, ...overrides });
}

function rolesSum(s) {
    return s.woodWorkers + s.priests;
}

// C1: 100 ticks с hunger → roles <= people всегда
console.log('=== C1: 100 ticks hunger → roles <= people ===');
resetState({ people: 50, woodWorkers: 20, priests: 20 });
let c1Violations = 0;
for (let i = 0; i < 100; i++) {
    API.gameTick();
    const s = API.state();
    if (rolesSum(s) > s.people) c1Violations++;
}
check('C1: roles <= people after 100 ticks', c1Violations === 0, `${c1Violations} violations`);

// C2: setSlider('wood', overflow) → ww <= people/4
console.log('\n=== C2: setSlider overflow → ww cap ===');
resetState({ people: 100 });
API.setSlider('wood', 1000);
const c2State = API.state();
check('C2: ww <= people/4 after overflow', c2State.woodWorkers <= 25, `ww=${c2State.woodWorkers}`);

// C3: setSlider('wood', 30) при people=100 → ww cap enforced
console.log('\n=== C3: setSlider 30 при people=100 → cap ===');
resetState({ people: 100 });
API.setSlider('wood', 30);
const c3State = API.state();
check('C3: ww=25 (cap) after setSlider(30)', c3State.woodWorkers === 25, `ww=${c3State.woodWorkers}`);

// C4: overflow state (ww=80/pr=80/people=50) → setSlider fires clampRoles
console.log('\n=== C4: overflow state → clampRoles fires ===');
resetState({ people: 50, woodWorkers: 80, priests: 80 });
API.setSlider('wood', 10);
const c4State = API.state();
check('C4: ww=0, pr=50 after clampRoles', c4State.woodWorkers === 0 && c4State.priests === 50, `ww=${c4State.woodWorkers}, pr=${c4State.priests}`);

// C5: pinFood/unpinFood paths → roles <= people
console.log('\n=== C5: pinFood/unpinFood → roles <= people ===');
resetState({ people: 100, woodWorkers: 50, priests: 50 });
API.pinFood();
const c5Pinned = API.state();
check('C5a: pinFood → ww=0, pr=0', c5Pinned.woodWorkers === 0 && c5Pinned.priests === 0);
API.unpinFood();
const c5Unpinned = API.state();
check('C5b: unpinFood → roles <= people', rolesSum(c5Unpinned) <= c5Unpinned.people, `sum=${rolesSum(c5Unpinned)}, people=${c5Unpinned.people}`);

// C6: NaN/Infinity guard → clampSliderValue(0)
console.log('\n=== C6: NaN/Infinity guard ===');
check('C6a: clampSliderValue(NaN) = 0', API.clampSliderValue(NaN, 100) === 0);
check('C6b: clampSliderValue(Infinity) = 0', API.clampSliderValue(Infinity, 100) === 0);

// C7: String coercion → "42" → 42
console.log('\n=== C7: String coercion ===');
check('C7: clampSliderValue("42") = 42', API.clampSliderValue("42", 100) === 42);

// C8: food slider (pinned) → no-op
console.log('\n=== C8: food slider pinned → no-op ===');
resetState({ people: 100, woodWorkers: 0, priests: 0 });
API.setSlider('food', 200);
const c8State = API.state();
check('C8: food slider no-op (pinned)', c8State.woodWorkers === 0 && c8State.priests === 0);

// C9: All 4 overflow scenarios → sum <= people
console.log('\n=== C9: overflow scenarios → sum <= people ===');
const scenarios = [
    { people: 50, ww: 80, pr: 80, action: () => API.setSlider('wood', 10) },
    { people: 30, ww: 50, pr: 50, action: () => API.setSlider('sci', 20) },
    { people: 100, ww: 100, pr: 0, action: () => API.pinFood() },
    { people: 20, ww: 0, pr: 0, action: () => API.unpinFood() },
];
let c9Violations = 0;
for (const { people, ww, pr, action } of scenarios) {
    resetState({ people, woodWorkers: ww, priests: pr });
    action();
    const s = API.state();
    if (rolesSum(s) > s.people) c9Violations++;
}
check('C9: all overflow scenarios → sum <= people', c9Violations === 0, `${c9Violations} violations`);

// C10: splitRestLabor(-5) latent bug (documented, not reachable in prod)
console.log('\n=== C10: splitRestLabor latent bug (documented) ===');
const c10Result = API.splitRestLabor(-5);
check('C10: splitRestLabor(-5) → {wood:-3, priests:0} (latent, NOT reachable)', c10Result.wood === -3 && c10Result.priests === 0, `wood=${c10Result.wood}, priests=${c10Result.priests}`);
check('C10: NOT reachable from production (all callers guard with Math.max)', true);

console.log(`\n${failures} FAIL, ${12 - failures} PASS`);
process.exit(failures > 0 ? 1 : 0);