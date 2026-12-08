// v12.513 (task 066): Integration-тесты полного цикла save → corrupt → load → recovery.
// Gap: loadstate_boundary (unit L1-L10), saveload_roundtrip (R1-R10) — но нет E2E для всех типов повреждения.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ loadState, saveState, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, SAVE_KEY: () => CONFIG.SAVE_KEY() }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// Helper: set corrupted save, load, verify no throw + valid structure
function loadCorrupted(saveContent) {
    const A = makeAPI(null, '{ loadState, saveState, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, SAVE_KEY: () => CONFIG.SAVE_KEY() }');
    A.localStorage._d = {};
    A.localStorage.setItem(A.SAVE_KEY(), saveContent);
    return A.loadState();
}

// C1: невалидный JSON (truncated string)
{
    const s = loadCorrupted('{"people": 100, "sc');
    check('C1a: truncated JSON → no throw', typeof s === 'object');
    check('C1b: truncated JSON → DEFAULT_STATE', s.people === API.DEFAULT().people);
}

// C2: JSON null
{
    const s = loadCorrupted('null');
    check('C2a: null JSON → no throw', typeof s === 'object');
    check('C2b: null JSON → все ключи DEFAULT', Object.keys(API.DEFAULT()).every(k => k in s));
}

// C3: JSON array [1,2,3]
{
    const s = loadCorrupted('[1,2,3]');
    check('C3a: array JSON → no throw', typeof s === 'object');
    check('C3b: array JSON → whitelist keys', JSON.stringify(Object.keys(s)) === JSON.stringify(Object.keys(API.DEFAULT())));
}

// C4: partial keys (missing science, tick)
{
    const s = loadCorrupted(JSON.stringify({ people: 150, woodWorkers: 20 }));
    check('C4a: partial — people override', s.people === 150);
    check('C4b: partial — science = DEFAULT', s.science === API.DEFAULT().science);
    check('C4c: partial — tick = DEFAULT', s.tick === API.DEFAULT().tick);
    check('C4d: partial — woodWorkers override', s.woodWorkers === 20);
}

// C5: extra keys (unknown fields)
{
    const s = loadCorrupted(JSON.stringify({ people: 200, unknownField: 'test', anotherBad: 123 }));
    check('C5a: extra keys — people override', s.people === 200);
    check('C5b: extra keys — unknownField отброшен', !('unknownField' in s));
    check('C5c: extra keys — whitelist strict', JSON.stringify(Object.keys(s)) === JSON.stringify(Object.keys(API.DEFAULT())));
}

// C6: non-numeric values (people: "abc", science: null)
{
    const s = loadCorrupted(JSON.stringify({ people: 'abc', science: null, tick: undefined }));
    check('C6a: people="abc" → sanitize 0', s.people === 0);
    check('C6b: science=null → sanitize 0', s.science === 0);
    check('C6c: tick=undefined → DEFAULT', s.tick === API.DEFAULT().tick);
}

// C7: negative values (people: -5, tick: -10)
{
    const s = loadCorrupted(JSON.stringify({ people: -5, tick: -10 }));
    check('C7a: people=-5 → sanitize (no NaN, не undefined)', typeof s.people === 'number' && !isNaN(s.people));
    check('C7b: tick=-10 → sanitize (no NaN, не undefined)', typeof s.tick === 'number' && !isNaN(s.tick));
    // v11.89: sanitize → not-finite → 0. Negative is finite, so should be preserved.
    check('C7c: people=-5 preserved (finite)', s.people === -5);
    check('C7d: tick=-10 preserved (finite)', s.tick === -10);
}

// C8: zero values (people: 0, science: 0)
{
    const s = loadCorrupted(JSON.stringify({ people: 0, science: 0, tick: 0 }));
    check('C8a: people=0 → 0', s.people === 0);
    check('C8b: science=0 → 0', s.science === 0);
    check('C8c: tick=0 → 0', s.tick === 0);
}

// C9: empty string
{
    const s = loadCorrupted('');
    check('C9a: empty string → no throw', typeof s === 'object');
    check('C9b: empty string → DEFAULT_STATE', JSON.stringify(s) === JSON.stringify(API.DEFAULT()));
}

// C10: very large JSON (stress test)
{
    const bigObj = { people: 999999 };
    for (let i = 0; i < 100; i++) bigObj['field' + i] = i;
    const s = loadCorrupted(JSON.stringify(bigObj));
    check('C10a: large JSON → no throw', typeof s === 'object');
    check('C10b: large JSON → people override', s.people === 999999);
    check('C10c: large JSON → extra keys dropped', JSON.stringify(Object.keys(s)) === JSON.stringify(Object.keys(API.DEFAULT())));
}

console.log('---');
console.log('save_load_corrupted_integration.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);