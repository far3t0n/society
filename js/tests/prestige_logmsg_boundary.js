// v12.209 (test-prestige-logmsg): doPrestige → logMsg — boundary-тест.
// Gap: js/prestige.js:42 logMsg(`🌳 Дерево переродилось: +${n} (×${fmtMult(prestigeMult())} навсегда)`)
// не покрыт — строка «Дерево переродилось» встречается в тестах только в комментарии (sim.js:234).
// Факты (код не тронут): doPrestige n>=1 → logMsg 1 строка с [tick]-префиксом; n=0 → early return (log пуст).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, doPrestige, prestigeMult, prestigeN, logMsg, log: () => log, setLog: l => { log = l; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, fmtMult }');
const C = API.CONFIG();
const DIV = C.PRESTIGE.SCIENCE_DIV;
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// L1: n=1 → logMsg ровно 1 строка, текст с +1 и ×1.25
{
    API.setLog([]);
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV, tick: 7 });
    API.doPrestige();
    const lg = API.log();
    check('L1a: n=1 → log.length === 1', lg.length === 1);
    check('L1b: строка содержит «Дерево переродилось»', lg[0].includes('Дерево переродилось'));
    check('L1c: +1 очков в тексте', lg[0].includes('+1'));
    check('L1d: ×1.25 навсегда (prestige=0+1)', lg[0].includes(API.fmtMult(1 + 1 * C.PRESTIGE.MULT_STEP)));
}

// L2: [tick]-префикс — logMsg пишет [state.tick]; tick обнуляется в resetState (до logMsg) → [0]
{
    API.setLog([]);
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV * 2, tick: 42 });
    API.doPrestige();
    const lg = API.log();
    check('L2a: префикс [0] (tick reset до logMsg)', lg[0].startsWith('[0] '));
    check('L2b: n=2 → +2 в тексте', lg[0].includes('+2'));
    check('L2c: ×1.5 навсегда (0+2×0.25)', lg[0].includes(API.fmtMult(1 + 2 * C.PRESTIGE.MULT_STEP)));
}

// L3: накопление — prestige=3, n=2 → prestige 5, ×2.25 в тексте
{
    API.setLog([]);
    API.setState({ ...API.DEFAULT(), prestige: 3, runSci: DIV * 2, tick: 1 });
    API.doPrestige();
    const lg = API.log();
    check('L3a: prestige 3+2=5', S().prestige === 5);
    check('L3b: ×2.25 в тексте', lg[0].includes(API.fmtMult(1 + 5 * C.PRESTIGE.MULT_STEP)));
}

// L4: CAP-clamp → ×11 навсегда (prestige=CAP, n=2 → clamp(CAP+2)=CAP)
{
    API.setLog([]);
    API.setState({ ...API.DEFAULT(), prestige: C.PRESTIGE.CAP, runSci: DIV * 2 });
    API.doPrestige();
    const lg = API.log();
    check('L4a: prestige CAP-clamped', S().prestige === C.PRESTIGE.CAP);
    check('L4b: ×11 навсегда в тексте', lg[0].includes(API.fmtMult(1 + C.PRESTIGE.CAP * C.PRESTIGE.MULT_STEP)));
}

// L5: n=0 → early return — log пуст
{
    API.setLog([]);
    API.setState({ ...API.DEFAULT(), prestige: 5, runSci: DIV - 1 });
    API.doPrestige();
    check('L5: n=0 → log пуст', API.log().length === 0);
}

// L6: LOG_LIMIT — logMsg pop при переполнении (10 строк, 11-я вытесняет старейшую)
{
    API.setLog([]);
    for (let i = 0; i < C.UI.LOG_LIMIT + 1; i++) API.logMsg('msg' + i);
    const lg = API.log();
    check('L6a: log.length === LOG_LIMIT', lg.length === C.UI.LOG_LIMIT);
    check('L6b: свежая строка наверху', lg[0].includes('msg' + C.UI.LOG_LIMIT));
    check('L6c: старейшая (msg0) вытеснена', !lg.some(s => s.includes('msg0]')));
}

// L7: prestigeN — gross runSci (после покупок не обнуляется) — текст log совпадает с N
{
    API.setLog([]);
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV * 3 });
    const n = API.prestigeN(S().runSci);
    API.doPrestige();
    check('L7: n=3 → +3 и ×1.75 в тексте', API.log()[0].includes('+3') && API.log()[0].includes(API.fmtMult(1 + 3 * C.PRESTIGE.MULT_STEP)));
}

console.log('---');
console.log('prestige_logmsg_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);