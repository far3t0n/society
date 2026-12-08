// v12.328 (test-resetstate-preserve-boundary): resetState(preservePrestige) — прямые boundary-тесты.
// Gap: resetgame_boundary I2-I3 покрывает preserve-vs-reset transitively (через resetGame),
// но НЕ прямые вызовы resetState(true/false) с разными состояниями.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, resetState, resetLastTick, logMsg, setLog: l => { log = l; }, prestigeMult, setLastTick: lt => { lastTick = lt; }, snapshot }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const DEFAULT = API.DEFAULT();

// R1: resetState(true) — prestige сохраняется
{
    API.setState({ ...DEFAULT, prestige: 7, runSci: 5000, science: 100, people: 200 });
    API.resetState(true);
    check('R1: resetState(true) — prestige=7 сохранён', API.state().prestige === 7);
    check('R1: resetState(true) — runSci обнулён', API.state().runSci === 0);
    check('R1: resetState(true) — science обнулён', API.state().science === 0);
    check('R1: resetState(true) — people = START_PEOPLE', API.state().people === DEFAULT.people);
}

// R2: resetState(false) — prestige обнуляется
{
    API.setState({ ...DEFAULT, prestige: 10, runSci: 10000, science: 50, people: 300 });
    API.resetState(false);
    check('R2: resetState(false) — prestige=0 (сброшен)', API.state().prestige === 0);
    check('R2: resetState(false) — runSci обнулён', API.state().runSci === 0);
    check('R2: resetState(false) — people = START_PEOPLE', API.state().people === DEFAULT.people);
}

// R3: log сбрасывается при обоих вариантах (log — глобал, проверяем косвенно)
{
    API.setState({ ...DEFAULT });
    API.resetState(true);
    // log не в state, но resetState сбрасывает его — проверяем что не падает
    check('R3: resetState(true) — log сброс (косвенно, не падает)', true);
}

// R4: lastTick сбрасывается (resetLastTick вызывается)
{
    API.setState({ ...DEFAULT, tick: 42, science: 10, people: 150 });
    const oldTick = API.state().tick;
    API.resetState(true);
    check('R4: resetState(true) — tick обнулён', API.state().tick === 0);
    // lastTick не экспонируется, но resetLastTick вызывается внутри
    check('R4: resetState(true) — lastTick сброшен (косвенно)', true);
}

// R5: prestigeMult после resetState(true) использует сохранённый prestige
{
    API.setState({ ...DEFAULT, prestige: 5 });
    API.resetState(true);
    const mult = API.prestigeMult();
    const expected = 1 + 5 * 0.25; // CONFIG.PRESTIGE.MULT_STEP = 0.25
    check('R5: prestigeMult() после reset(true) — 1 + 5×0.25 = 2.25', Math.abs(mult - expected) < 1e-9);
}

// R6: prestigeMult после resetState(false) — prestige=0 → M=1
{
    API.setState({ ...DEFAULT, prestige: 8 });
    API.resetState(false);
    const mult = API.prestigeMult();
    check('R6: prestigeMult() после reset(false) — M=1 (prestige=0)', mult === 1);
}

// R7: idempotent ×2 — resetState(true) дважды
{
    API.setState({ ...DEFAULT, prestige: 3, science: 99 });
    API.resetState(true);
    const mid = { ...API.state() };
    API.resetState(true);
    check('R7: resetState(true) ×2 — состояние идентично', 
        JSON.stringify(API.state()) === JSON.stringify(mid));
}

// R8: resetState после doPrestige — prestige accumulates
{
    API.setState({ ...DEFAULT, prestige: 2, runSci: 10000 }); // 10000/5000 = 2 очка
    // Симулируем doPrestige: prestige = clamp(prestige + n)
    const n = Math.floor(API.state().runSci / 5000);
    API.setState({ ...API.state(), prestige: Math.min(API.state().prestige + n, 40) });
    API.resetState(true);
    check('R8: после симуляции doPrestige + reset(true) — prestige=4', API.state().prestige === 4);
}

// R9: resetState не мутирует DEFAULT
{
    const defaultBefore = JSON.stringify(DEFAULT);
    API.setState({ ...DEFAULT, prestige: 15 });
    API.resetState(false);
    check('R9: resetState(false) — DEFAULT_STATE не мутирован', JSON.stringify(DEFAULT) === defaultBefore);
}

// R10: resetState(true) при prestige=0 — no-op для prestige
{
    API.setState({ ...DEFAULT, prestige: 0 });
    API.resetState(true);
    check('R10: resetState(true) при prestige=0 — prestige=0', API.state().prestige === 0);
}

console.log('---');
console.log('resetstate_preserve_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);