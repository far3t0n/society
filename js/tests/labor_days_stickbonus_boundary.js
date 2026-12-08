const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderCorePeople, stickBonusLabor, foodCapSlots, getLaborEff, fmtTick, invalidateCoreEls }');
let fails = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) fails++; }

// Case A: ww=10, p=100, eff=1.0 → bonus = min(40,100,120)/3 = 13.33 → laborDays = 113.33
API.invalidateCoreEls();
API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 0, woodWorkers: 10 });
API.renderCorePeople(false, {people: 0, sci: 0});
check('A: ww=10 p=100 eff=1.0 → labor-days "113.33" (p*eff + bonus)', String(API.__els['labor-days'].textContent) === '113.33');

// Case B: ww=0 → bonus=0 → laborDays = p*eff (old behavior preserved)
API.invalidateCoreEls();
API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 0, woodWorkers: 0 });
API.renderCorePeople(false, {people: 0, sci: 0});
check('B: ww=0 → labor-days "100" (no bonus)', String(API.__els['labor-days'].textContent) === '100');

// Case C: eff=1.1 (lit=10), ww=25, p=100 → prod=min(100,100)=100, cons=min(100,100,120)=100, bonus=100/3*1.1=36.67, laborDays=110+36.67=146.67
API.invalidateCoreEls();
API.setState({ ...API.DEFAULT(), people: 100, literacyLevel: 10, woodWorkers: 25 });
API.renderCorePeople(false, {people: 0, sci: 0});
check('C: ww=25 p=100 lit=10 → labor-days "146.67"', String(API.__els['labor-days'].textContent) === '146.67');

// Case D: cap wall — p=200, ww=50 → prod=min(200,200)=200, cons=min(200,200,120)=120, bonus=120/3=40, laborDays=200+40=240
API.invalidateCoreEls();
API.setState({ ...API.DEFAULT(), people: 200, literacyLevel: 0, woodWorkers: 50 });
API.renderCorePeople(false, {people: 0, sci: 0});
check('D: p=200 ww=50 (cap wall) → labor-days "240"', String(API.__els['labor-days'].textContent) === '240');

console.log(fails === 0 ? 'ALL PASS' : fails + ' FAILURES');
process.exit(fails === 0 ? 0 : 1);
