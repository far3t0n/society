// v12.244 (test-sanitizestate-boundary): sanitizeState() direct unit-coverage.
// S1-S8: partial override, missing keys → DEFAULT, non-number → 0, mixed, undefined, whitelist, idempotent, purity.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ sanitize: sanitizeState, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// S1: partial override — some keys overridden, rest = DEFAULT
{
    const d = API.DEFAULT();
    const partial = { people: 100, tick: 5 };
    const r = API.sanitize(partial);
    check('S1: partial — people=100', r.people === 100);
    check('S1: partial — tick=5', r.tick === 5);
    check('S1: partial — territoryLevel=DEFAULT', r.territoryLevel === d.territoryLevel);
    check('S1: partial — all keys present', JSON.stringify(Object.keys(r)) === JSON.stringify(Object.keys(d)));
}

// S2: all keys missing → DEFAULT_STATE
{
    const r = API.sanitize({});
    check('S2: empty object → DEFAULT', JSON.stringify(r) === JSON.stringify(API.DEFAULT()));
}

// S3: non-number types → 0
{
    const r = API.sanitize({
        people: '100',
        science: true,
        tick: null,
        priests: { n: 5 },
        woodWorkers: [1, 2, 3],
        prestige: undefined
    });
    check('S3: string → 0', r.people === 0);
    check('S3: boolean → 0', r.science === 0);
    check('S3: null → 0', r.tick === 0);
    check('S3: object → 0', r.priests === 0);
    check('S3: array → 0', r.woodWorkers === 0);
    check('S3: undefined → DEFAULT (not 0)', r.prestige === API.DEFAULT().prestige);
}

// S4: mixed — finite preserved, non-finite → 0, garbage → 0
{
    const r = API.sanitize({
        people: 100,
        science: 2.5,
        tick: Infinity,
        runSci: -3,
        literacyLevel: NaN,
        junk: 42
    });
    check('S4: people=100 preserved', r.people === 100);
    check('S4: science=2.5 preserved', r.science === 2.5);
    check('S4: tick=Infinity → 0', r.tick === 0);
    check('S4: runSci=-3 preserved', r.runSci === -3);
    check('S4: literacyLevel=NaN → 0', r.literacyLevel === 0);
    check('S4: junk dropped', !('junk' in r));
}

// S5: undefined explicit (key exists, value undefined) → DEFAULT (not 0)
{
    const r = API.sanitize({ people: undefined, tick: undefined });
    check('S5: people=undefined → DEFAULT', r.people === API.DEFAULT().people);
    check('S5: tick=undefined → DEFAULT', r.tick === API.DEFAULT().tick);
}

// S6: result keys = exactly DEFAULT_STATE keys (whitelist)
{
    const d = API.DEFAULT();
    const r = API.sanitize({ ...d, extra1: 10, extra2: 'junk', __proto__: null });
    check('S6: no extra keys', !('extra1' in r) && !('extra2' in r));
    check('S6: keys match DEFAULT exactly', JSON.stringify(Object.keys(r)) === JSON.stringify(Object.keys(d)));
}

// S7: idempotent — calling twice gives same result
{
    const input = { people: 50, tick: 10 };
    const r1 = API.sanitize(input);
    const r2 = API.sanitize(input);
    check('S7: idempotent — same result', JSON.stringify(r1) === JSON.stringify(r2));
}

// S8: pure function — does not mutate input
{
    const input = { people: 75, science: 10 };
    const inputCopy = JSON.stringify(input);
    API.sanitize(input);
    check('S8: pure — input not mutated', JSON.stringify(input) === inputCopy);
}

console.log(`\n${failures === 0 ? 'ALL PASS' : failures + ' FAILURES'}`);
process.exit(failures > 0 ? 1 : 0);