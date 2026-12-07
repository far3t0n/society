// v12.306 (test-logmsg-tick-boundary, P3 generated): logMsg() [tick]-префикс при
// ДИНАМИЧЕСКИ меняющемся state.tick. Gap: logmsg_limit L3 = префикс при СТАТИЧНОМ tick;
// logmsg_edge/content = текст/лимит. Здесь — snapshot-семантика: префикс каждого нового
// сообщения = ТЕКУЩИЙ tick (на момент вызова), старые записи НЕ переписываются.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ logMsg, log: () => log, setLog: l => { log = l; }, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const fresh = () => API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });

// T1: tick=0 → '[0] a'
{ fresh(); API.setLog([]);
  API.state().tick = 0;
  API.logMsg('a');
  check('T1: tick=0 → log[0] = "[0] a"', API.log()[0] === '[0] a', API.log()[0]); }

// T2: tick=5 → '[5] b' (префикс = текущий tick)
{ fresh(); API.setLog([]);
  API.state().tick = 5;
  API.logMsg('b');
  check('T2: tick=5 → log[0] = "[5] b"', API.log()[0] === '[5] b', API.log()[0]); }

// T3: tick=7 → новый '[7] c', старый '[5] b' НЕ переписан
{ fresh(); API.setLog([]);
  API.state().tick = 5;
  API.logMsg('b');
  API.state().tick = 7;
  API.logMsg('c');
  check('T3: log[0] = "[7] c" (новый snapshot)', API.log()[0] === '[7] c', API.log()[0]);
  check('T3: log[1] = "[5] b" (старый префикс не переписан)', API.log()[1] === '[5] b', API.log()[1]); }

// T4: ×3 с тиками 10/20/30 → newest-first, префиксы [10]/[20]/[30]
{ fresh(); API.setLog([]);
  API.state().tick = 10; API.logMsg('x');
  API.state().tick = 20; API.logMsg('y');
  API.state().tick = 30; API.logMsg('z');
  check('T4: ×3 → length=3', API.log().length === 3, String(API.log().length));
  check('T4: newest-first [30]/[20]/[10]',
      API.log()[0] === '[30] z' && API.log()[1] === '[20] y' && API.log()[2] === '[10] x',
      JSON.stringify(API.log())); }

// T5: tick=0 после tick=42 (reset) → новый лог '[0] ...' (префикс из текущего state)
{ fresh(); API.setLog([]);
  API.state().tick = 42; API.logMsg('old');
  API.setState({ ...API.DEFAULT(), people: 100, tick: 0 }); // reset
  API.logMsg('new');
  check('T5: reset tick=0 → log[0] = "[0] new"', API.log()[0] === '[0] new', API.log()[0]);
  check('T5: log[1] = "[42] old" (история сохранена)', API.log()[1] === '[42] old', API.log()[1]); }

console.log(failures ? failures + ' FAIL' : 'ALL PASS');
process.exit(failures ? 1 : 0);