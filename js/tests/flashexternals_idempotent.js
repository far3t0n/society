// test-flashexternals-idempotent: flashExternals() — idempotent ×2 (0 direct coverage).
// Gap: main_tickflash.js — happy-path + throw-paths, но нет теста на повторный вызов.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ flashExternals, pulse }');
const __els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// I1: первый вызов — все 6 TARGETS получают свои классы
{ API.flashExternals();
  const targets = [
    ['tick', 'tick-pulse'],
    ['hex-home', 'tick-pulse'],
    ['people-d', 'tick-pulse'],
    ['donut', 'tick-pulse'],
    ['eq-fill', 'eq-pulse-tick'],
    ['balance', 'bl-flash'],
  ];
  const ok = targets.every(([id, cls]) => __els[id].added.includes(cls));
  check('I1: первый вызов — все 6 узлов получают классы', ok); }

// I2: второй вызов — все 6 узлов получают классы повторно (pulse remove→add)
{ __els['tick'].added = []; __els['hex-home'].added = []; __els['people-d'].added = [];
  __els['donut'].added = []; __els['eq-fill'].added = []; __els['balance'].added = [];
  API.flashExternals();
  const targets = [
    ['tick', 'tick-pulse'],
    ['hex-home', 'tick-pulse'],
    ['people-d', 'tick-pulse'],
    ['donut', 'tick-pulse'],
    ['eq-fill', 'eq-pulse-tick'],
    ['balance', 'bl-flash'],
  ];
  const ok = targets.every(([id, cls]) => __els[id].added.includes(cls));
  check('I2: второй вызов — все 6 узлов получают классы повторно', ok); }

// I3: idempotent ×3 — повторный вызов не ломает, классы добавляются
{ __els['tick'].added = []; __els['hex-home'].added = []; __els['people-d'].added = [];
  __els['donut'].added = []; __els['eq-fill'].added = []; __els['balance'].added = [];
  API.flashExternals(); API.flashExternals(); API.flashExternals();
  const ok = __els['tick'].added.filter(c => c === 'tick-pulse').length === 3;
  check('I3: idempotent ×3 — tick-pulse добавлен 3×', ok); }

// I4: pulse remove→add порядок — каждый вызов pulse() делает remove→reflow→add
{ __els['tick'].added = []; __els['tick'].removed = [];
  API.flashExternals();
  // tick-pulse должен быть 1× added, 1× removed (pulse remove→add)
  const addedCount = __els['tick'].added.filter(c => c === 'tick-pulse').length;
  const removedCount = __els['tick'].removed.filter(c => c === 'tick-pulse').length;
  check('I4: pulse remove→add ×1 — tick-pulse add=1, remove=1', addedCount === 1 && removedCount === 1); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
