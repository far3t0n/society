// v12.65 (refactor-reset-state-dup): тесты resetState() — T1-T4
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, resetState, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');
const C = API.CONFIG();
const D = API.DEFAULT();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: resetState(false) — полный сброс (prestige → 0)
{
    API.setState({ ...D, prestige: 10, science: 100 });
    API.resetState(false);
    check('T1a: resetState(false) → prestige=0', API.state().prestige === 0);
    check('T1b: resetState(false) → science=0', API.state().science === 0);
}

// T2: resetState(true) — prestige сохраняется
{
    API.setState({ ...D, prestige: 10, science: 100 });
    API.resetState(true);
    check('T2a: resetState(true) → prestige=10', API.state().prestige === 10);
    check('T2b: resetState(true) → science=0', API.state().science === 0);
}

// T3: resetState(false) — все поля DEFAULT_STATE
{
    API.setState({ ...D, prestige: 5, people: 200 });
    API.resetState(false);
    check('T3a: resetState(false) → people=DEFAULT', API.state().people === D.people);
    check('T3b: resetState(false) → prestige=DEFAULT', API.state().prestige === D.prestige);
}

// T4: resetState(true) — prestige = state.prestige (не DEFAULT)
{
    API.setState({ ...D, prestige: 42 });
    API.resetState(true);
    check('T4: resetState(true) → prestige=42', API.state().prestige === 42);
}

if (failures > 0) {
    console.error(failures + ' FAIL');
    process.exit(1);
}
console.log('ALL PASS');
