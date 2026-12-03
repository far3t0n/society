// v12.60 (refactor-testfile-split): game.js: tickFood/tickScience/growthPerTick. v12.60: split из refactored.js.
// Файл: js/tests/tick_math.js
const { makeAPI } = require('./test_env.js');
const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, computeFood, DEFAULT: () => DEFAULT_STATE, tick: gameTick, tickFood, tickScience, scienceRate, growthPerTick, EPS: () => CONFIG.UI.EPSILON }');
const document = API.document;
const __els = API.__els;
const __rows = API.__rowsData;
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const EPS = API.EPS();
// --- T6: tickFood/tickScience (v8.4 refactor-gametick) — gameTick = оркестратор ---
{
    API.setState({ ...API.DEFAULT(), people: 100, science: 0 });
    const foodBefore = API.computeFood();
    API.tickFood();
    check('T6 tickFood: people = f(food) — net surplus даёт рост', S().people >= 100);
    check('T6 tickFood: наука не трогается', S().science === 0);

    API.setState({ ...API.DEFAULT(), people: 100, science: 5 });
    const rate = API.scienceRate();
    API.tickScience();
    check('T6 tickScience: science += rate', Math.abs(S().science - (5 + rate)) < EPS);
    check('T6 tickScience: runSci += rate (gross за run)', Math.abs(S().runSci - rate) < EPS);
    check('T6 tickScience: люди не трогается', S().people === 100);

    // gameTick = оркестратор: eда + наука + clamp за один тик
    API.setState({ ...API.DEFAULT(), people: 100, science: 5, woodWorkers: 5, priests: 5 });
    API.tick();
    check('T6 gameTick: и еда, и наука за тик', S().science > 5 && S().people >= 100);
}

// --- T7: growthPerTick — единая точка growth (v9.7, refactor-growth-single) ---
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    check('T7 growthPerTick: net=50, p=100 → min(1, 50) = 1', API.growthPerTick(50) === 1);
    check('T7 growthPerTick: net=0.5, p=100 → min(1, 0.5) = 0.5', Math.abs(API.growthPerTick(0.5) - 0.5) < EPS);
    check('T7 growthPerTick: net=-5 → 0 (clamp)', API.growthPerTick(-5) === 0);
    API.setState({ ...API.DEFAULT(), people: 200 });
    check('T7 growthPerTick: net=50, p=200 → min(2, 50) = 2', API.growthPerTick(50) === 2);
}



console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');

process.exit(failures === 0 ? 0 : 1);
