// v12.172 (test-reset-wrapper-boundary): тесты обёрток confirmReset/applyReset.
// confirmReset → confirmAction(resetConfirmText()) —委托-контракт.
// applyReset → resetState(false) —委托-контракт.
// Boundary: confirm-false → no-op, confirm-true → executed.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, confirmReset, applyReset, resetGame, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, lastTick: () => lastTick, resetLastTick }');

const D = API.DEFAULT();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === confirmReset tests (C1-C3) ===

// C1: confirmReset() —委托 confirmAction(resetConfirmText())
{
    API.__setConfirm(true);
    const result = API.confirmReset();
    check('C1a: confirmReset() returns true when confirm=true', result === true);
}

// C2: confirmReset() —委托 confirmAction(resetConfirmText()) — false case
{
    API.__setConfirm(false);
    const result = API.confirmReset();
    check('C2: confirmReset() returns false when confirm=false', result === false);
}

// C3: confirmReset() —委托 confirmAction(resetConfirmText()) — state не меняется
{
    API.__setConfirm(false);
    API.setState({ ...D, people: 500, science: 999 });
    const before = JSON.stringify(API.state());
    API.confirmReset();
    const after = JSON.stringify(API.state());
    check('C3: confirmReset() false — state не трогается', before === after);
}

// === applyReset tests (A1-A3) ===

// A1: applyReset() —委托 resetState(false)
{
    API.__setConfirm(true);
    API.setState({ ...D, people: 500, science: 999, prestige: 10 });
    API.applyReset();
    const s = API.state();
    check('A1: applyReset() → prestige=0 (resetState(false))', s.prestige === 0);
    check('A1b: applyReset() → science=0', s.science === 0);
    check('A1c: applyReset() → people=DEFAULT', s.people === D.people);
}

// A2: applyReset() — lastTick сбрасывается (resetState контракт)
{
    API.__setConfirm(true);
    API.setState({ ...D, people: 100 });
    API.applyReset();
    const lt = API.lastTick();
    check('A2: applyReset() → lastTick.people = state.people', lt.people === API.state().people);
    check('A2b: applyReset() → lastTick.science = 0', lt.science === 0);
    check('A2c: applyReset() → lastTick.tick = state.tick', lt.tick === API.state().tick);
}

// A3: applyReset() — save round-trip (localStorage = DEFAULT)
{
    API.__setConfirm(true);
    API.setState({ ...D, people: 777 });
    API.applyReset();
    const key = API.CONFIG().SAVE_KEY();
    const saved = JSON.parse(API.localStorage.getItem(key));
    check('A3: applyReset() → localStorage = DEFAULT', JSON.stringify(saved) === JSON.stringify(D));
}

// === Integration tests (I1-I3) ===

// I1: confirm-false → resetGame no-op (confirmReset guard)
{
    API.__setConfirm(false);
    API.setState({ ...D, people: 321, science: 777 });
    API.resetGame();
    const s = API.state();
    check('I1: resetGame() confirm=false → state unchanged (p=321)', s.people === 321);
    check('I1b: resetGame() confirm=false → state unchanged (sci=777)', s.science === 777);
}

// I2: confirm-true → resetGame полный сброс (confirmReset + applyReset)
{
    API.__setConfirm(true);
    API.setState({ ...D, people: 500, science: 999, prestige: 20 });
    API.resetGame();
    const s = API.state();
    check('I2: resetGame() confirm=true → все поля DEFAULT',
        s.people === D.people && s.science === 0 && s.prestige === 0);
}

// I3: confirmReset + applyReset — idempotent (два вызова = один результат)
{
    API.__setConfirm(true);
    API.setState({ ...D, people: 42 });
    API.applyReset();
    const afterFirst = JSON.stringify(API.state());
    API.applyReset();
    const afterSecond = JSON.stringify(API.state());
    check('I3: applyReset() idempotent', afterFirst === afterSecond);
}

if (failures > 0) {
    console.error(failures + ' FAIL');
    process.exit(1);
}
console.log('ALL PASS');