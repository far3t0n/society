// v12.154: doPrestige reset-контракт (таска test-doPrestige-reset-contract, P3).
// Gap: doPrestige — единственный путь resetState(true) (preservePrestige).
// prestige.js v11.31 покрывает prestige/people/science/tick; НЕ покрыт:
// runSci/woodWorkers/priests/literacyLevel/yieldLevel/territoryLevel/log/lastTick/
// localStorage/текст logMsg/n=0 no-op (полнота reset-контракта).
// Факты (код не тронут):
// 1. doPrestige n>=1 → state = {...DEFAULT_STATE, prestige: state.prestige+n (clamped)},
//    log=[], resetLastTick, saveState, logMsg.
// 2. n=0 → early return: state/log/lastTick/localStorage нетронуты.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, doPrestige, prestigeMult, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON }');
const C = API.CONFIG();
const DIV = C.PRESTIGE.SCIENCE_DIV;
const S = () => API.state();
const saved = () => JSON.parse(API.localStorage.getItem(C.SAVE_KEY()));

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// R1: full reset — все run-поля = DEFAULT после doPrestige
{
    API.setState({ ...API.DEFAULT(), people: 500, runSci: DIV * 3, woodWorkers: 40, priests: 60,
        literacyLevel: 7, yieldLevel: 12, territoryLevel: 5, science: 8888, tick: 42, prestige: 2 });
    API.doPrestige();
    const s = S(), d = API.DEFAULT();
    check('R1: runSci reset → 0', s.runSci === 0);
    check('R1: woodWorkers reset → 0', s.woodWorkers === 0);
    check('R1: priests reset → 0', s.priests === 0);
    check('R1: literacyLevel reset → 0', s.literacyLevel === 0);
    check('R1: yieldLevel reset → 0', s.yieldLevel === 0);
    check('R1: territoryLevel reset → 0', s.territoryLevel === 0);
    check('R1: people reset → START_PEOPLE', s.people === C.START_PEOPLE);
    check('R1: science reset → 0', s.science === 0);
    check('R1: tick reset → 0', s.tick === 0);
    check('R1: все run-поля === DEFAULT (кроме prestige)',
        s.woodWorkers === d.woodWorkers && s.priests === d.priests && s.literacyLevel === d.literacyLevel &&
        s.yieldLevel === d.yieldLevel && s.territoryLevel === d.territoryLevel && s.runSci === d.runSci);
}

// R2: prestige сохранён + n добавлен (preserve-контракт)
{
    API.setState({ ...API.DEFAULT(), people: 300, runSci: DIV * 2, prestige: 3 });
    API.doPrestige();
    check('R2: prestige сохранён + n (3+2=5)', S().prestige === 5);
    check('R2: prestigeMult = 1+5×STEP', Math.abs(API.prestigeMult() - (1 + 5 * C.PRESTIGE.MULT_STEP)) < API.EPS());
    API.setState({ ...API.DEFAULT(), runSci: DIV * 2, prestige: C.PRESTIGE.CAP });
    API.doPrestige();
    check('R2: prestige CAP-clamped (CAP+2 → CAP)', S().prestige === C.PRESTIGE.CAP);
}

// R5: n=0 no-op — state/log/localStorage/lastTick нетронуты
{
    API.setState({ ...API.DEFAULT(), people: 300, runSci: DIV - 1, woodWorkers: 7, science: 42, prestige: 9, tick: 11 });
    const before = JSON.stringify(S());
    const savedBefore = API.localStorage.getItem(C.SAVE_KEY());
    API.doPrestige();
    check('R5: n=0 → state нетронут (1:1)', JSON.stringify(S()) === before);
    check('R5: n=0 → prestige нетронут (9)', S().prestige === 9);
    check('R5: n=0 → runSci нетронут', S().runSci === DIV - 1);
    check('R5: n=0 → localStorage нетронут', API.localStorage.getItem(C.SAVE_KEY()) === savedBefore);
}

// R4: saveState — localStorage синхронен со state после doPrestige
{
    API.setState({ ...API.DEFAULT(), people: 400, runSci: DIV * 4, prestige: 1 });
    API.doPrestige();
    const sv = saved(), s = S();
    check('R4: localStorage синхронен — people', sv.people === s.people);
    check('R4: localStorage синхронен — prestige (1+4=5)', sv.prestige === 5);
    check('R4: localStorage синхронен — runSci=0', sv.runSci === 0);
    check('R4: localStorage синхронен — tick=0', sv.tick === 0);
}

console.log('---');
console.log('doPrestige_reset_contract.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
