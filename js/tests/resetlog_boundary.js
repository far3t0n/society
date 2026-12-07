// test-resetlog-boundary (v12.304, P3 generated): сброс state.log во всех путях сброса.
// Gap: resetGame→log=[] покрыт (state_save.js:45), doPrestige+logMsg покрыт
// (prestige_logmsg_boundary.js). НЕ покрыто: resetState(true/false) напрямую —
// log=[] при непустом log до вызова; doPrestige при log=[a,b,c] → ровно 1 строка.
// Факты (код не тронут): game.js:9 resetState → state.log=[]; game.js:27 resetGame →
// resetState(false); prestige.js:44 doPrestige → resetState(true); prestige.js:42 logMsg «🌳».
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, resetState, resetGame, doPrestige, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, log: () => log, setLog: l => { log = l; }, logMsg }');
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// R1: resetState(true) — log=[] при непустом log, prestige сохранён
{ API.setState({ ...API.DEFAULT(), prestige: 4 });
  API.setLog(['a', 'b', 'c']);
  API.resetState(true);
  check('R1a: resetState(true) → log = []', API.log().length === 0);
  check('R1b: resetState(true) → prestige сохранён (4)', S().prestige === 4); }

// R2: resetState(false) — log=[] при непустом log, prestige обнулён
{ API.setState({ ...API.DEFAULT(), prestige: 7 });
  API.setLog(['x']);
  API.resetState(false);
  check('R2a: resetState(false) → log = []', API.log().length === 0);
  check('R2b: resetState(false) → prestige = 0', S().prestige === 0); }

// R3: resetGame (confirm) — log=[] даже при непустом log до вызова
{ API.setState({ ...API.DEFAULT() });
  API.setLog(['m1', 'm2']);
  API.__setConfirm(true);
  API.resetGame();
  check('R3a: resetGame → log = []', API.log().length === 0);
  check('R3b: resetGame → state = DEFAULT', JSON.stringify(S()) === JSON.stringify(API.DEFAULT())); }

// R4: doPrestige при log=[a,b,c] → ровно 1 строка «🌳»
{ API.setState({ ...API.DEFAULT(), runSci: 2 * API.CONFIG().PRESTIGE.SCIENCE_DIV, prestige: 0, tick: 9 });
  API.setLog(['a', 'b', 'c']);
  API.doPrestige();
  check('R4a: doPrestige → log.length = 1 (старые затёрты)', API.log().length === 1);
  check('R4b: log[0] = «🌳 Дерево переродилось»', API.log()[0].includes('🌳 Дерево переродилось')); }

console.log('---');
console.log('resetlog_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);