// v12.373 (test-logmsg-nonstring-boundary): logMsg() с не-строковыми аргументами.
// Gap: logmsg_edge_boundary.js E1-E9 — только string-входы; non-string (0/null/undefined/NaN/
// array/object) не покрыты ни в одном из 6 logmsg-тестов.
// Факт кода (js/state.js:21): logMsg(msg) { log.unshift(`[${state.tick}] ${msg}`); ... } —
// template literal приводит ЛЮБОЙ аргумент к строке (String coercion), НЕ throw.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ logMsg, log: () => log, state: () => state, CONFIG: () => CONFIG, setLog: l => { log = l; } }');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const tick = API.state().tick;
const prefix = '[' + tick + '] ';

// N1: logMsg(0) → '[tick] 0' — 0 НЕ falsy-drop (unshift всегда выполняется)
{ API.setLog([]);
  API.logMsg(0);
  check('N1: logMsg(0) → log[0] = "[tick] 0"', API.log()[0] === prefix + '0', API.log()[0]);
  check('N1: log.length = 1', API.log().length === 1); }

// N2: logMsg(null) → '[tick] null'
{ API.setLog([]);
  API.logMsg(null);
  check('N2: logMsg(null) → "[tick] null"', API.log()[0] === prefix + 'null', API.log()[0]); }

// N3: logMsg(undefined) → '[tick] undefined'
{ API.setLog([]);
  API.logMsg(undefined);
  check('N3: logMsg(undefined) → "[tick] undefined"', API.log()[0] === prefix + 'undefined', API.log()[0]); }

// N4: logMsg(NaN) → '[tick] NaN'
{ API.setLog([]);
  API.logMsg(NaN);
  check('N4: logMsg(NaN) → "[tick] NaN"', API.log()[0] === prefix + 'NaN', API.log()[0]); }

// N5: logMsg(true/false) → 'true'/'false' (newest-first: log[0]=false, log[1]=true)
{ API.setLog([]);
  API.logMsg(true);
  API.logMsg(false);
  check('N5a: logMsg(false) newest → log[0] = "[tick] false"', API.log()[0] === prefix + 'false', API.log()[0]);
  check('N5b: logMsg(true) older → log[1] = "[tick] true"', API.log()[1] === prefix + 'true', API.log()[1]); }

// N6: logMsg([]) → '[tick] ' (empty array → String([]) === '')
{ API.setLog([]);
  API.logMsg([]);
  check('N6: logMsg([]) → "[tick] " (empty)', API.log()[0] === prefix, JSON.stringify(API.log()[0])); }

// N7: logMsg([1,2]) → '[tick] 1,2'
{ API.setLog([]);
  API.logMsg([1, 2]);
  check('N7: logMsg([1,2]) → "[tick] 1,2"', API.log()[0] === prefix + '1,2', API.log()[0]); }

// N8: logMsg({}) → '[tick] [object Object]'
{ API.setLog([]);
  API.logMsg({});
  check('N8: logMsg({}) → "[tick] [object Object]"', API.log()[0] === prefix + '[object Object]', API.log()[0]); }

// N9: logMsg(123.456) → '[tick] 123.456' (Number.toString, НЕ fmtTick — logMsg не форматирует)
{ API.setLog([]);
  API.logMsg(123.456);
  check('N9: logMsg(123.456) → toString (не fmtTick)', API.log()[0] === prefix + '123.456', API.log()[0]); }

// N10: logMsg(-0) → '[tick] 0' (String(-0) === '0')
{ API.setLog([]);
  API.logMsg(-0);
  check('N10: logMsg(-0) → "[tick] 0"', API.log()[0] === prefix + '0', API.log()[0]); }

// N11: logMsg(1e21) → '[tick] 1e+21' (String экспоненциальная форма)
{ API.setLog([]);
  API.logMsg(1e21);
  check('N11: logMsg(1e21) → "1e+21"', API.log()[0] === prefix + '1e+21', API.log()[0]); }

// N12: logMsg(±Infinity) → 'Infinity'/'-Infinity' (newest-first: log[0]=-Infinity)
{ API.setLog([]);
  API.logMsg(Infinity);
  API.logMsg(-Infinity);
  check('N12a: logMsg(-Infinity) newest → log[0] = "-Infinity"', API.log()[0] === prefix + '-Infinity', API.log()[0]);
  check('N12b: logMsg(Infinity) older → log[1] = "Infinity"', API.log()[1] === prefix + 'Infinity', API.log()[1]); }

// N13: mixed sequence string→number→string: newest-first порядок сохранён
{ API.setLog([]);
  API.logMsg('first');
  API.logMsg(42);
  API.logMsg('third');
  check('N13a: log.length = 3', API.log().length === 3);
  check('N13b: log[0] = newest (third)', API.log()[0] === prefix + 'third', API.log()[0]);
  check('N13c: log[1] = number 42', API.log()[1] === prefix + '42', API.log()[1]);
  check('N13d: log[2] = oldest (first)', API.log()[2] === prefix + 'first', API.log()[2]); }

// N14: limit сохраняется: 11 mixed-записей → log.length = LOG_LIMIT (pop с хвоста)
{ API.setLog([]);
  for (let i = 0; i < 11; i++) API.logMsg(i);
  check('N14: 11 mixed → log.length = LOG_LIMIT', API.log().length === API.CONFIG().UI.LOG_LIMIT, String(API.log().length));
  check('N14b: log[0] = newest (10)', API.log()[0] === prefix + '10', API.log()[0]);
  check('N14c: oldest (0) выпал', !API.log().some(m => m === prefix + '0')); }

// N15: tick-префикс на всех non-string записях
{ API.setLog([]);
  const vals = [0, null, undefined, NaN, true, [], {}, 123.456, -0, 1e21];
  for (const v of vals) API.logMsg(v);
  check('N15: all entries start with tick-prefix', API.log().every(m => m.startsWith(prefix)));
  check('N15b: log.length = 10', API.log().length === 10); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');