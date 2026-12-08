// v12.346 (test-scirace-edge-boundary): scienceRate() (js/state.js) edge/boundary S1-S12.
// v12.493 (task 004 шаг 4): формула priests×PRIEST_MULT×M (BASE/PER_CAP удалены).
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, scienceRate, prestigeMult }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// S1: people=0, priests=0 → 0
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 0 });
    check('S1: people=0, priests=0 → scienceRate()=0', API.scienceRate() === 0);
}

// S2: people=100, priests=0 → 0 (task 004: люди не дают науку)
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 0 });
    check('S2: people=100, priests=0 → 0', Math.abs(API.scienceRate() - 0) < 1e-9);
}

// S3: people=0, priests=10 → 10
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: 10 });
    check('S3: people=0, priests=10 → 10', Math.abs(API.scienceRate() - 10) < 1e-9);
}

// S4: people=100, priests=10, prestige=0 (M=1) → 10
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 0 });
    check('S4: people=100, priests=10, prestige=0 → 10', Math.abs(API.scienceRate() - 10) < 1e-9);
}

// S5: people=100, priests=10, prestige=40 (M=11) → 110
{
    API.setState({ ...API.DEFAULT(), people: 100, priests: 10, prestige: 40 });
    check('S5: people=100, priests=10, prestige=40 → 110', Math.abs(API.scienceRate() - 110) < 1e-9);
}

// S6: дробные people=100.5, priests=10.5, prestige=0 → 10.5
{
    API.setState({ ...API.DEFAULT(), people: 100.5, priests: 10.5, prestige: 0 });
    check('S6: fractional priests=10.5 → 10.5', Math.abs(API.scienceRate() - 10.5) < 1e-9);
}

// S7: overflow people=1e6, priests=1e3 → 1000
{
    API.setState({ ...API.DEFAULT(), people: 1e6, priests: 1e3 });
    check('S7: overflow priests=1e3 → 1000', Math.abs(API.scienceRate() - 1e3) < 1e-6);
}

// S8: отрицательные priests=-10 → -10 (propagate, нет guard)
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: -10 });
    check('S8: priests=-10 → -10 (propagate, нет clamp)', Math.abs(API.scienceRate() - (-10)) < 1e-9);
}

// S9: NaN priests → NaN propagate
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: NaN });
    check('S9: priests=NaN → NaN propagate', Number.isNaN(API.scienceRate()));
}

// S10: Infinity priests → Infinity
{
    API.setState({ ...API.DEFAULT(), people: 0, priests: Infinity });
    check('S10: priests=Infinity → Infinity', API.scienceRate() === Infinity);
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
