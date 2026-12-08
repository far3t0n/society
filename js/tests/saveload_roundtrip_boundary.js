// v12.363 (test-saveload-roundtrip-boundary): saveState() → loadState() round-trip для всех полей state.
// Gap: loadstate_boundary.js — loadState (empty/corrupted/partial/NaN/whitelist), gametick_save_boundary.js — save после gameTick (science/people), но НЕ полный round-trip всех 10 полей state с проверкой значений.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, saveState, loadState, sanitizeState }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const DEFAULT = API.DEFAULT();

// Helper: set state, save, load, return loaded
function roundTrip(newState) {
    API.setState({ ...DEFAULT, ...newState });
    API.saveState();
    return API.loadState();
}

// R1-R10: базовые значения всех полей
{
    const s = roundTrip({ people: 100 });
    check('R1: people=100 → save→load → 100', s.people === 100);
}
{
    const s = roundTrip({ territoryLevel: 5 });
    check('R2: territoryLevel=5 → save→load → 5', s.territoryLevel === 5);
}
{
    const s = roundTrip({ yieldLevel: 3 });
    check('R3: yieldLevel=3 → save→load → 3', s.yieldLevel === 3);
}
{
    const s = roundTrip({ science: 500 });
    check('R4: science=500 → save→load → 500', s.science === 500);
}
{
    const s = roundTrip({ literacyLevel: 2 });
    check('R5: literacyLevel=2 → save→load → 2', s.literacyLevel === 2);
}
{
    const s = roundTrip({ priests: 30 });
    check('R6: priests=30 → save→load → 30', s.priests === 30);
}
{
    const s = roundTrip({ woodWorkers: 40 });
    check('R7: woodWorkers=40 → save→load → 40', s.woodWorkers === 40);
}
{
    const s = roundTrip({ tick: 42 });
    check('R8: tick=42 → save→load → 42', s.tick === 42);
}
{
    const s = roundTrip({ runSci: 1000 });
    check('R9: runSci=1000 → save→load → 1000', s.runSci === 1000);
}
{
    const s = roundTrip({ prestige: 7 });
    check('R10: prestige=7 → save→load → 7', s.prestige === 7);
}

// R11-R15: дробные/большие/edge
{
    const s = roundTrip({ people: 100.5 });
    check('R11: people=100.5 (дробный) → save→load → 100.5', s.people === 100.5);
}
{
    const s = roundTrip({ science: 1e6 });
    check('R12: science=1e6 → save→load → 1e6', s.science === 1e6);
}
{
    const s = roundTrip({ prestige: 0, runSci: 0 });
    check('R13: prestige=0, runSci=0 → save→load → 0/0', s.prestige === 0 && s.runSci === 0);
}
{
    const s = roundTrip({ tick: 0 });
    check('R14: tick=0 → save→load → 0', s.tick === 0);
}
{
    // R15: все поля одновременно (mix)
    const s = roundTrip({
        people: 250,
        territoryLevel: 8,
        yieldLevel: 12,
        science: 9999,
        literacyLevel: 4,
        priests: 60,
        woodWorkers: 80,
        tick: 1234,
        runSci: 50000,
        prestige: 3
    });
    check('R15: все поля mix → save→load → 1:1',
        s.people === 250 && s.territoryLevel === 8 && s.yieldLevel === 12 &&
        s.science === 9999 && s.literacyLevel === 4 && s.priests === 60 &&
        s.woodWorkers === 80 && s.tick === 1234 && s.runSci === 50000 && s.prestige === 3);
}

// Summary
console.log(failures === 0 ? '✓ 15/15 PASS' : `✗ ${failures} FAIL`);
process.exit(failures === 0 ? 0 : 1);