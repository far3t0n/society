// v12.247 (test-logmsg-content-boundary): logMsg() — формат префикса [tick] + содержимое prod-сообщений.
// Gap: logmsg_limit/edge покрывают лимит/пустое/unicode; здесь — 7 prod-текстов logMsg из game.js/actions.js/
// foodcap.js/territory.js/prestige.js — [tick]-префикс + формат «+N (net X)» / «-N (дровосеки X, ...)».
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, logMsg, log: () => log, setLog: l => { log = l; }, CONFIG: () => CONFIG, fmtNet, fmtMult, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// C1: «👶 +N (net X.X)» — формат роста из game.js applyGrowth
{ API.setLog([]); API.setState({ ...API.DEFAULT(), tick: 7 });
  API.logMsg('👶 +1 (net ' + API.fmtNet(0.5) + ')');
  check('C1: [tick]-префикс', API.log()[0].startsWith('[7] '));
  check('C1: «👶 +1» в тексте', API.log()[0].includes('👶 +1'));
  check('C1: «net 0.5» (fmtNet, DECIMALS_NET=1)', API.log()[0].includes('net 0.5')); }

// C2: «💀 Голод: -N (дровосеки X, жрецы Y, еда Z)» — формат kill из game.js gameTick
{ API.setLog([]); API.setState({ ...API.DEFAULT(), tick: 3 });
  API.logMsg('💀 Голод: -10 (дровосеки 5, жрецы 3, еда 2)');
  check('C2: [tick]-префикс', API.log()[0].startsWith('[3] '));
  check('C2: «-10» убито', API.log()[0].includes('-10'));
  check('C2: распределение «дровосеки 5»', API.log()[0].includes('дровосеки 5')); }

// C3: «🌍 территория: макс» — territory.js max-ветка
{ API.setLog([]); API.setState({ ...API.DEFAULT(), tick: 0 });
  API.logMsg('🌍 территория: макс');
  check('C3: [tick]-префикс', API.log()[0].startsWith('[0] '));
  check('C3: «🌍 территория: макс»', API.log()[0].includes('🌍 территория: макс')); }

// C4: «🌾 урожайность: макс» — foodcap.js max-ветка
{ API.setLog([]); API.setState({ ...API.DEFAULT(), tick: 12 });
  API.logMsg('🌾 урожайность: макс');
  check('C4: «🌾 урожайность: макс»', API.log()[0].includes('🌾 урожайность: макс'));
  check('C4: [tick]-префикс', API.log()[0].startsWith('[12] ')); }

// C5: «📚 грамотность: макс» — actions.js max-ветка
{ API.setLog([]); API.setState({ ...API.DEFAULT(), tick: 5 });
  API.logMsg('📚 грамотность: макс');
  check('C5: «📚 грамотность: макс»', API.log()[0].includes('📚 грамотность: макс'));
  check('C5: [tick]-префикс', API.log()[0].startsWith('[5] ')); }

// C6: «🌳 Дерево переродилось: +N (×M навсегда)» — prestige.js
{ API.setLog([]); API.setState({ ...API.DEFAULT(), tick: 0 });
  API.logMsg('🌳 Дерево переродилось: +2 (×' + API.fmtMult(1.5) + ' навсегда)');
  check('C6: «Дерево переродилось»', API.log()[0].includes('Дерево переродилось'));
  check('C6: «+2»', API.log()[0].includes('+2'));
  check('C6: «×1.50 навсегда» (fmtMult)', API.log()[0].includes('×1.50 навсегда')); }

// C7: лог newest-first — 3 prod-сообщения → порядок [tick] на каждом
{ API.setLog([]);
  API.logMsg('👶 +1 (net 0.50)');
  API.logMsg('💀 Голод: -5');
  API.logMsg('📚 грамотность: макс');
  const lg = API.log();
  check('C7: log.length = 3', lg.length === 3);
  check('C7: newest-first (грамотность сверху)', lg[0].includes('грамотность'));
  check('C7: oldest снизу (👶)', lg[2].includes('👶'));
  check('C7: [tick]-префикс на всех', lg.every(l => l.startsWith('[0] '))); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
