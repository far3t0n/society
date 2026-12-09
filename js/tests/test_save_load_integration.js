// v12.608 (task 249): test-save-load-integration.js — полный integration cycle.
// Gap: saveload_roundtrip (R1-R10) — roundtrip всех полей; save_load_corrupted_integration (C1-C10) — corrupted saves.
// Здесь — E2E: полный cycle save → clear → load → verify, включая corrupted scenarios.
const { makeAPI } = require('./test_env.js');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function mk() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, saveState, loadState, sanitizeState, SAVE_KEY: () => CONFIG.SAVE_KEY() }');
}

// Helper: set state → save → load (без clear — save уже в localStorage)
function saveLoad(api, newState) {
    api.setState({ ...api.DEFAULT(), ...newState });
    api.saveState();
    return api.loadState();
}

// C1: полный cycle с изменёнными полями
{
    const A = mk();
    const s = saveLoad(A, { people: 100, science: 500, territoryLevel: 3, tick: 42, runSci: 200, prestige: 1 });
    check('C1a: people=100 restored', s.people === 100);
    check('C1b: science=500 restored', s.science === 500);
    check('C1c: territoryLevel=3 restored', s.territoryLevel === 3);
    check('C1d: tick=42 restored', s.tick === 42);
    check('C1e: runSci=200 restored', s.runSci === 200);
    check('C1f: prestige=1 restored', s.prestige === 1);
}

// C2: corrupted JSON (truncated)
{
    const A = mk();
    A.localStorage._d = {};
    A.localStorage.setItem(A.SAVE_KEY(), '{"people": 100, "sc');
    const s = A.loadState();
    check('C2a: truncated JSON → DEFAULT_STATE.people', s.people === A.DEFAULT().people);
    check('C2b: truncated JSON → no throw', typeof s === 'object');
}

// C3: corrupted JSON (null)
{
    const A = mk();
    A.localStorage._d = {};
    A.localStorage.setItem(A.SAVE_KEY(), 'null');
    const s = A.loadState();
    check('C3a: null JSON → DEFAULT_STATE', s.people === A.DEFAULT().people);
    check('C3b: null JSON → no throw', typeof s === 'object');
}

// C4: missing keys (partial save)
{
    const A = mk();
    A.localStorage._d = {};
    A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: 50 }));
    const s = A.loadState();
    check('C4a: partial save → people=50', s.people === 50);
    check('C4b: partial save → science=0 (default)', s.science === 0);
    check('C4c: partial save → tick=0 (default)', s.tick === 0);
    check('C4d: partial save → all DEFAULT keys present', Object.keys(s).length === Object.keys(A.DEFAULT()).length);
}

// C5: extra keys (unknown keys from old save)
{
    const A = mk();
    A.localStorage._d = {};
    A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: 80, sticks: 100, legacyWood: 50, science: 20 }));
    const s = A.loadState();
    check('C5a: extra key sticks removed', s.sticks === undefined);
    check('C5b: extra key legacyWood removed', s.legacyWood === undefined);
    check('C5c: people=80 preserved', s.people === 80);
    check('C5d: science=20 preserved', s.science === 20);
    check('C5e: only DEFAULT keys present', Object.keys(s).every(k => k in A.DEFAULT()));
}

// C6: NaN/Infinity → sanitize to 0
{
    const A = mk();
    A.localStorage._d = {};
    A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: NaN, science: Infinity, tick: 10 }));
    const s = A.loadState();
    // JSON.stringify(NaN) → "null", JSON.stringify(Infinity) → "null"
    check('C6a: NaN → sanitize to 0', s.people === 0);
    check('C6b: Infinity → sanitize to 0', s.science === 0);
    check('C6c: tick=10 preserved', s.tick === 10);
}

// C7: negative values (не sanitize — sanitize только non-finite)
{
    const A = mk();
    A.localStorage._d = {};
    A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: -5, science: -100 }));
    const s = A.loadState();
    check('C7a: negative people preserved', s.people === -5);
    check('C7b: negative science preserved', s.science === -100);
}

// C8: multiple save/load cycles (idempotent)
{
    const A = mk();
    A.setState({ ...A.DEFAULT(), people: 75, science: 300 });
    A.saveState();
    let s1 = A.loadState();
    check('C8a: cycle 1 → people=75', s1.people === 75);
    
    A.setState(s1);
    A.saveState();
    let s2 = A.loadState();
    check('C8b: cycle 2 → people=75 (idempotent)', s2.people === 75);
    
    A.setState(s2);
    A.saveState();
    let s3 = A.loadState();
    check('C8c: cycle 3 → people=75 (stable)', s3.people === 75);
}

// C9: save after load (roundtrip: один env, save персистентен)
{
    const A = mk();
    A.localStorage._d = {};
    A.localStorage.setItem(A.SAVE_KEY(), JSON.stringify({ people: 60, science: 150 }));
    const loaded = A.loadState();
    A.setState(loaded);
    A.saveState();
    // Roundtrip: loadState читает то, что записал saveState (тот же localStorage)
    const reloaded = A.loadState();
    check('C9a: save after load → people preserved', reloaded.people === 60);
    check('C9b: save after load → science preserved', reloaded.science === 150);
}

// C10: empty localStorage (no save yet)
{
    const A = mk();
    A.localStorage._d = {};
    const s = A.loadState();
    check('C10a: empty localStorage → DEFAULT_STATE', s.people === A.DEFAULT().people);
    check('C10b: empty localStorage → all keys present', Object.keys(s).length === Object.keys(A.DEFAULT()).length);
}

console.log('\n' + (failures === 0 ? '✅ ALL PASS' : '❌ ' + failures + ' FAILURES'));
process.exit(failures);