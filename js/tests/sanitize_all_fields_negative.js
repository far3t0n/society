// v12.633 (task 338): sanitize_all_fields_negative — comprehensive sanitizeState тест.
// Gap: save_load_corrupted_integration C7 тестирует people=-5, sanitize_boundary T2 —
// non-finite. Здесь — ВСЕ 10 полей DEFAULT_STATE с negative/zero/NaN/Infinity/string/bool.
// Контракт (probe): sanitizeState сохраняет finite negative (не clampит!),
// non-finite → 0, non-number → 0, missing → DEFAULT.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sanitize: sanitizeState, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const D = API.DEFAULT();
const KEYS = Object.keys(D);

// --- S1: все 10 полей с negative values → сохранены (finite) ---
{
    const neg = {};
    for (const k of KEYS) neg[k] = -Math.abs(D[k] || 1) - 1; // каждый field отрицательный
    const r = API.sanitize(neg);
    let allNeg = true;
    for (const k of KEYS) {
        if (r[k] >= 0) { allNeg = false; break; } // finite negative сохранён
    }
    check('S1: все 10 полей negative → сохранены (finite, не clamp)', allNeg);
    check('S1b: people=-101 сохранён (-abs(100)-1)', r.people === -101);
    check('S1c: tick=-2 сохранён (-abs(0||1)-1)', r.tick === -2);
}

// --- S2: все 10 полей с zero → сохранены ---
{
    const zero = {};
    for (const k of KEYS) zero[k] = 0;
    const r = API.sanitize(zero);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S2: все 10 полей zero → сохранены', allZero);
}

// --- S3: все 10 полей с NaN → 0 ---
{
    const nan = {};
    for (const k of KEYS) nan[k] = NaN;
    const r = API.sanitize(nan);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S3: все 10 полей NaN → 0', allZero);
}

// --- S4: все 10 полей с Infinity → 0 ---
{
    const inf = {};
    for (const k of KEYS) inf[k] = Infinity;
    const r = API.sanitize(inf);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S4: все 10 полей Infinity → 0', allZero);
}

// --- S5: все 10 полей с -Infinity → 0 ---
{
    const ninf = {};
    for (const k of KEYS) ninf[k] = -Infinity;
    const r = API.sanitize(ninf);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S5: все 10 полей -Infinity → 0', allZero);
}

// --- S6: все 10 полей с string → 0 ---
{
    const str = {};
    for (const k of KEYS) str[k] = '100';
    const r = API.sanitize(str);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S6: все 10 полей string → 0', allZero);
}

// --- S7: все 10 полей с boolean → 0 ---
{
    const bool = {};
    for (const k of KEYS) bool[k] = true;
    const r = API.sanitize(bool);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S7: все 10 полей boolean → 0', allZero);
}

// --- S8: все 10 полей с null → 0 ---
{
    const nul = {};
    for (const k of KEYS) nul[k] = null;
    const r = API.sanitize(nul);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S8: все 10 полей null → 0', allZero);
}

// --- S9: все 10 полей с object → 0 ---
{
    const obj = {};
    for (const k of KEYS) obj[k] = { n: 5 };
    const r = API.sanitize(obj);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S9: все 10 полей object → 0', allZero);
}

// --- S10: все 10 полей с array → 0 ---
{
    const arr = {};
    for (const k of KEYS) arr[k] = [1, 2];
    const r = API.sanitize(arr);
    let allZero = true;
    for (const k of KEYS) {
        if (r[k] !== 0) { allZero = false; break; }
    }
    check('S10: все 10 полей array → 0', allZero);
}

// --- S11: mixed — finite сохранены, мусор → 0, missing → DEFAULT ---
{
    const mixed = { people: 100, science: 2.5, tick: Infinity, priests: -10, junk: 9 };
    const r = API.sanitize(mixed);
    check('S11a: mixed — people=100 сохранён', r.people === 100);
    check('S11b: mixed — science=2.5 сохранён', r.science === 2.5);
    check('S11c: mixed — tick=Infinity → 0', r.tick === 0);
    check('S11d: mixed — priests=-10 сохранён', r.priests === -10);
    check('S11e: mixed — junk отброшен', r.junk === undefined);
    check('S11f: mixed — missing keys = DEFAULT', r.territoryLevel === D.territoryLevel && r.yieldLevel === D.yieldLevel);
}

// --- S12: ключи result = ровно ключи DEFAULT (порядок+набор) ---
{
    const r = API.sanitize({ people: 50, junk: 1 });
    check('S12: ключи result = ровно ключи DEFAULT',
        JSON.stringify(Object.keys(r)) === JSON.stringify(KEYS));
}

// --- S13: negative float сохранён (не floor/round) ---
{
    const r = API.sanitize({ people: -5.5, science: 2.7, tick: -0.1 });
    check('S13a: people=-5.5 сохранён (float)', r.people === -5.5);
    check('S13b: science=2.7 сохранён (float)', r.science === 2.7);
    check('S13c: tick=-0.1 сохранён (float)', r.tick === -0.1);
}

// --- S14: -0 сохранён как -0 (не нормализуется в 0) ---
{
    const r = API.sanitize({ people: -0 });
    check('S14: people=-0 → -0 (Object.is)', Object.is(r.people, -0));
}

// --- S15: пустой parsed → ровно DEFAULT ---
{
    const r = API.sanitize({});
    check('S15: пустой parsed → DEFAULT', JSON.stringify(r) === JSON.stringify(D));
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures ? 1 : 0);