// v12.346 (test-scirace-edge-boundary): scienceRate() (js/state.js:87) edge/boundary S1-S12.
// Gap: sci_rate_boundary.js S1-S7 — happy-path (people=100/priests=0), gameTick consistency;
// missing edge cases: people=0, overflow, NaN/Infinity, отрицательные, дробные, idempotent, purity.
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, scienceRate, prestigeMult }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const CONFIG = { SCI: { BASE: 0, PER_CAP: 0.01, PRIEST_MULT: 1 }, PRESTIGE: { MULT_STEP: 0.25 } };

// S1: people=0, priests=0 → 0
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 0 });
    check('S1: people=0, priests=0 → scienceRate()=0', API.scienceRate() === 0);
}

// S2: people=100, priests=0 → base=1.0 (1%×100), spec=0
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
    check('S2: people=100, priests=0 → 1.0', Math.abs(API.scienceRate() - 1.0) < 1e-9);
}

// S3: people=0, priests=10 → base=0, spec=10×1×1=10
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
    check('S3: people=0, priests=10 → 10', Math.abs(API.scienceRate() - 10) < 1e-9);
}

// S4: people=100, priests=10, prestige=0 (M=1) → 1+10=11
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 0 });
    check('S4: people=100, priests=10, prestige=0 → 11', Math.abs(API.scienceRate() - 11) < 1e-9);
}

// S5: people=100, priests=10, prestige=40 (M=1+40×0.25=11) → 1+10×11=111
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 40 });
    check('S5: people=100, priests=10, prestige=40 → 111', Math.abs(API.scienceRate() - 111) < 1e-9);
}

// S6: дробные people=100.5, priests=10.5, prestige=0 → 1.005 + 10.5×1×1 = 11.505
{
    API.setState({ ...API.DEFAULT(), people: 100.5, priests: 10.5, prestige: 0 });
    const expected = 1.005 + 10.5;
    check('S6: fractional people=100.5, priests=10.5 → 11.505', Math.abs(API.scienceRate() - expected) < 1e-9);
}

// S7: overflow people=1e6, priests=1e3 → base=1e4, spec=1e3, total=1.1e4
{
    API.setState({ ...API.DEFAULT(), people: 1e6, priests: 1e3 });
    const expected = 1e4 + 1e3;
    check('S7: overflow people=1e6, priests=1e3 → 11000', Math.abs(API.scienceRate() - expected) < 1e-6);
}

// S8: отрицательные people=-10, priests=0 → base=-0.1 (propagate, нет guard)
{
    API.setState({ ...API.DEFAULT(), people: -10, priests: 0 });
    check('S8: people=-10 → -0.1 (propagate, нет clamp)', Math.abs(API.scienceRate() - (-0.1)) < 1e-9);
}

// S9: NaN people → NaN propagate
{
    API.setState({ ...API.DEFAULT(), people: NaN, priests: 0 });
    check('S9: people=NaN → NaN propagate', Number.isNaN(API.scienceRate()));
}

// S10: Infinity people → Infinity
{
    API.setState({ ...API.DEFAULT(), people: Infinity, priests: 0 });
    check('S10: people=Infinity → Infinity', API.scienceRate() === Infinity);
}

// S11: idempotent ×2 (same result after two calls)
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10 });
    const r1 = API.scienceRate();
    const r2 = API.scienceRate();
    check('S11: idempotent ×2', r1 === r2);
}

// S12: чистая функция (state не мутирует после вызова)
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10 });
    const before = JSON.stringify(API.state());
    API.scienceRate();
    const after = JSON.stringify(API.state());
    check('S12: чистая функция (state не мутирует)', before === after);
}

console.log(failures ? (failures + ' FAIL') : 'ALL PASS (test-scirace-edge-boundary)');
