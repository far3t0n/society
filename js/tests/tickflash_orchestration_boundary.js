// v12.262 (test-tickflash-orchestration-boundary): tickFlash() — оркестрация 4 подфункций.
// Gap: flashTickBar имеет 2 прямых вызова (main_tickflash.js), но оркестрация
// tickFlash → flashTickPanel/flashExternals/flashTickBar/resetTickCycle не проверяется
// напрямую (только статические строковые asserts в tickflash.js + #tick-panel pulse).
// T1-T6: side-effects всех 4 подфункций через tickFlash + throw-guard.
// Порядок extraFiles: tick-cycle.js ДО main.js (main.js исполняет initTickCycle на eval).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js', 'main.js'], '{ tickFlash, tdDeltaIds, invalidateMainDomCache }');
const __els = API.__els;
const document = API.document;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: tickFlash() → .tick-bar получает tick-pulse + tick-sync (flashTickBar side-effect)
{ const bar = document.querySelector('#tick-progress .tick-bar');
  API.tickFlash();
  check('T1: tickFlash → .tick-bar tick-pulse', bar.added.includes('tick-pulse'));
  check('T1: tickFlash → .tick-bar tick-sync', bar.added.includes('tick-sync')); }

// T2: tickFlash() → все 6 Δ-узлов (tdDeltaIds) получают tick-pulse (flashTickPanel side-effect)
// v12.404: Δ-id теперь через getCachedMainEl (mainDomCache), не querySelector
{ const deltaIds = API.tdDeltaIds();
  check('T2: tdDeltaIds = 6 узлов', deltaIds.length === 6);
  API.tickFlash();
  const allPulsed = deltaIds.every(id =>
      __els[id] && __els[id].added.includes('tick-pulse'));
  check('T2: tickFlash → все 6 Δ-узлов tick-pulse', allPulsed); }

// T3: tickFlash() → все 6 externals TARGETS получают свой класс (flashExternals side-effect)
{ const TARGETS = [['tick','tick-pulse'],['hex-home','tick-pulse'],['people-d','tick-pulse'],
                   ['donut','tick-pulse'],['eq-fill','eq-pulse-tick'],['balance','bl-flash']];
  API.tickFlash();
  const allOk = TARGETS.every(([id, cls]) => __els[id].added.includes(cls));
  check('T3: tickFlash → все 6 externals TARGETS', allOk); }

// T4: tickFlash() → resetTickCycle side-effect (hand.animationPlayState = running, v12.274)
{ API.tickFlash();
  check('T4: tickFlash → hand.animationPlayState = running', __els['tick-cycle-hand'].style.animationPlayState === 'running'); }

// T5: tickFlash() ×2 → .tick-bar added растёт на 2 (idempotent re-pulse: remove+add)
{ const bar = document.querySelector('#tick-progress .tick-bar');
  const before = bar.added.length;
  API.tickFlash(); API.tickFlash();
  check('T5: tickFlash ×2 → .tick-bar added ×4 (2 на вызов)', bar.added.length === before + 4); }

// T6: throw #tick-panel → ни один side-effect не выполнен (guard до подфункций)
// v12.404: сброс кэша перед throw-тестом
{ API.invalidateMainDomCache();
  const realGE = document.getElementById;
  document.getElementById = (id) => (id === 'tick-panel' ? null : realGE(id));
  const bar = document.querySelector('#tick-progress .tick-bar');
  const beforeBar = bar.added.length;
  const beforeHand = __els['tick-cycle-hand'].style.animationPlayState;
  let threw = false;
  try { API.tickFlash(); } catch (e) { threw = e.message.includes('tickFlash: нет #tick-panel'); }
  document.getElementById = realGE;
  check('T6: throw #tick-panel', threw);
  check('T6: throw → .tick-bar side-effect НЕ выполнен', bar.added.length === beforeBar);
  check('T6: throw → hand.animationPlayState НЕ изменён', __els['tick-cycle-hand'].style.animationPlayState === beforeHand); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');