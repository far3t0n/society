// v12.243 (test-logmsg-edge-boundary): logMsg() edge-случаи — пустое сообщение, unicode/emoji,
// очень длинное сообщение, special chars, idempotent ×2.
// Gap: logmsg_limit.js L1-L4 = limit/tick-prefix/CONFIG; здесь — edge-входы.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ logMsg, log: () => log, state: () => state, CONFIG: () => CONFIG, setLog: l => { log = l; } }');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const tick = API.state().tick;
const prefix = '[' + tick + '] ';

// E1: пустое сообщение → '[tick] ' (пустой текст после префикса)
{ API.setLog([]);
  API.logMsg('');
  check('E1: logMsg("") → log[0] = prefix', API.log()[0] === prefix + '', 'len=' + API.log()[0].length);
  check('E1: logMsg("") → log[0].startsWith(prefix)', API.log()[0].startsWith(prefix)); }

// E2: emoji сообщение → preserves emoji
{ API.setLog([]);
  API.logMsg('🌳 Дерево переродилось');
  check('E2: logMsg(emoji) → log[0] includes emoji', API.log()[0].includes('🌳'));
  check('E2: logMsg(emoji) → startsWith prefix', API.log()[0].startsWith(prefix)); }

// E3: unicode/mixed languages → preserves all chars
{ API.setLog([]);
  API.logMsg('тест unicode:测试');
  check('E3: logMsg(unicode) → preserves Cyrillic', API.log()[0].includes('тест'));
  check('E3: logMsg(unicode) → preserves Chinese', API.log()[0].includes('测试')); }

// E4: very long message (1000 chars) → preserved
{ API.setLog([]);
  const long = 'a'.repeat(1000);
  API.logMsg(long);
  check('E4: logMsg(1000 chars) → length preserved', API.log()[0].length === prefix.length + 1000);
  check('E4: logMsg(1000 chars) → content intact', API.log()[0].includes('a'.repeat(100))); }

// E5: special chars — '<script>', '&amp;', newline — not escaped (plain text)
{ API.setLog([]);
  API.logMsg('<script>alert(1)</script>');
  check('E5: logMsg("<script>") → not escaped', API.log()[0].includes('<script>'));
  API.setLog([]);
  API.logMsg('&amp;');
  check('E5: logMsg("&amp;") → literal', API.log()[0].includes('&amp;'));
  API.setLog([]);
  API.logMsg('line1\nline2');
  check('E5: logMsg("line1\\nline2") → newline preserved', API.log()[0].includes('\n')); }

// E6: idempotent ×2 — two identical messages → two different entries (both in log)
{ API.setLog([]);
  API.logMsg('duplicate');
  API.logMsg('duplicate');
  check('E6: two identical → log.length = 2', API.log().length === 2);
  check('E6: log[0] = newest (both duplicate)', API.log()[0].includes('duplicate') && API.log()[1].includes('duplicate')); }

// E7: limit + edge — push 11 empty messages → log[10] выпало, log[0] = empty
{ API.setLog([]);
  for (let i = 0; i < 11; i++) API.logMsg('');
  check('E7: 11 empty → log.length = LOG_LIMIT', API.log().length === API.CONFIG().UI.LOG_LIMIT);
  check('E7: all entries are empty after prefix', API.log().every(m => m === prefix)); }

// E8: limit + long messages — push 11 long messages → limit enforced
{ API.setLog([]);
  const long = 'x'.repeat(500);
  for (let i = 0; i < 11; i++) API.logMsg(long);
  check('E8: 11 long → log.length = LOG_LIMIT', API.log().length === API.CONFIG().UI.LOG_LIMIT);
  check('E8: all entries contain long msg', API.log().every(m => m.includes(long))); }

// E9: mixed edge cases — empty/emoji/long вперемешку
{ API.setLog([]);
  API.logMsg('');
  API.logMsg('🌳');
  API.logMsg('a'.repeat(200));
  check('E9: mixed edge cases → log.length = 3', API.log().length === 3);
  check('E9: log[0] = newest (long msg)', API.log()[0].includes('a'.repeat(50))); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');