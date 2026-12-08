// v12.322 (test-logmsg-dynamic-tick-boundary P3): logMsg() — префикс [tick] при
// ДИНАМИЧЕСКИ меняющемся state.tick + граничные кейсы (tick=0, tick=MAX_INT, tick после reset).
// Gap: logmsg_tick_boundary T1-T5 = базовые snapshot-семантики; здесь — edge-кейсы
// (tick=0 после reset, очень большие tick, tick=NaN/undefined → fallback).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ logMsg, log: () => log, setLog: l => { log = l; }, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');
const LOG_LIMIT = API.CONFIG().UI.LOG_LIMIT;

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const fresh = () => API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });

// G1: tick=0 → '[0] msg' (минимальный tick)
{ fresh(); API.setLog([]);
  API.state().tick = 0;
  API.logMsg('start');
  check('G1: tick=0 → log[0] = "[0] start"', API.log()[0] === '[0] start', API.log()[0]); }

// G2: tick=1 → '[1] first_tick'
{ fresh(); API.setLog([]);
  API.state().tick = 1;
  API.logMsg('first_tick');
  check('G2: tick=1 → log[0] = "[1] first_tick"', API.log()[0] === '[1] first_tick', API.log()[0]); }

// G3: tick=999999 → '[999999] big' (очень большой tick)
{ fresh(); API.setLog([]);
  API.state().tick = 999999;
  API.logMsg('big');
  check('G3: tick=999999 → log[0] = "[999999] big"', API.log()[0] === '[999999] big', API.log()[0]); }

// G4: tick=Number.MAX_SAFE_INTEGER → '[<max>] extreme' (экстремальный tick)
{ fresh(); API.setLog([]);
  API.state().tick = Number.MAX_SAFE_INTEGER;
  API.logMsg('extreme');
  check('G4: tick=MAX_SAFE_INT → log[0] starts with "["', API.log()[0].startsWith('['), API.log()[0]);
  check('G4: log[0] ends with "] extreme"', API.log()[0].endsWith('] extreme'), API.log()[0]); }

// G5: reset tick=0 после tick=500 → новый лог '[0] reset', старый '[500] old' сохранён
{ fresh(); API.setLog([]);
  API.state().tick = 500;
  API.logMsg('old');
  API.setState({ ...API.DEFAULT(), people: 100, tick: 0 }); // reset
  API.logMsg('reset');
  check('G5: reset → log[0] = "[0] reset"', API.log()[0] === '[0] reset', API.log()[0]);
  check('G5: log[1] = "[500] old" (история сохранена)', API.log()[1] === '[500] old', API.log()[1]); }

// G6: tick дробный → '[1.5] frac' (float tick, нецелый)
{ fresh(); API.setLog([]);
  API.state().tick = 1.5;
  API.logMsg('frac');
  check('G6: tick=1.5 → log[0] = "[1.5] frac"', API.log()[0] === '[1.5] frac', API.log()[0]); }

// G7: tick отрицательный → '[-1] negative' (edge-кейс, не норм в prod, но проверка)
{ fresh(); API.setLog([]);
  API.state().tick = -1;
  API.logMsg('negative');
  check('G7: tick=-1 → log[0] = "[-1] negative"', API.log()[0] === '[-1] negative', API.log()[0]); }

// G8: tick=undefined → fallback (проверка что не упадёт)
{ fresh(); API.setLog([]);
  delete API.state().tick; // undefined
  let threw = false;
  try { API.logMsg('no_tick'); } catch (e) { threw = true; }
  check('G8: tick=undefined → не throw', !threw);
  if (!threw) {
      check('G8: log[0] содержит "no_tick"', API.log()[0].includes('no_tick'), API.log()[0]);
  } }

// G9: 3 сообщения с тиками 100/200/300 → newest-first, все префиксы сохранены
{ fresh(); API.setLog([]);
  API.state().tick = 100; API.logMsg('a');
  API.state().tick = 200; API.logMsg('b');
  API.state().tick = 300; API.logMsg('c');
  check('G9: 3 сообщения → length=3', API.log().length === 3, String(API.log().length));
  check('G9: newest-first [300]/[200]/[100]',
      API.log()[0].startsWith('[300]') && API.log()[1].startsWith('[200]') && API.log()[2].startsWith('[100]'),
      JSON.stringify(API.log().map(l => l.slice(0, 10)))); }

// G10: tick после LOG_LIMIT push → новые сообщения сохраняют свой tick (не переписываются старые)
{ fresh(); API.setLog([]);
  for (let i = 0; i < LOG_LIMIT + 5; i++) {
      API.state().tick = i * 10;
      API.logMsg('msg' + i);
  }
  check('G10: ' + (LOG_LIMIT + 5) + ' сообщений → limit=' + LOG_LIMIT, API.log().length === LOG_LIMIT, String(API.log().length));
  check('G10: log[0] = newest (tick=' + ((LOG_LIMIT + 4) * 10) + ')', API.log()[0].startsWith('[' + ((LOG_LIMIT + 4) * 10) + ']'), API.log()[0]);
  check('G10: log[' + (LOG_LIMIT - 1) + '] = oldest in limit (tick=' + (5 * 10) + ')', API.log()[LOG_LIMIT - 1].startsWith('[' + (5 * 10) + ']'), API.log()[LOG_LIMIT - 1]); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');