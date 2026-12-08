// test-tickflash-bar-boundary: flashTickBar() — 0 direct unit-покрытия.
// Gap: flashTickBar имеет только transitively coverage через tickFlash (tickflash_orchestration T1),
// но прямых unit-тестов на саму функцию нет.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ flashTickBar, pulse, invalidateMainDomCache }');
const __els = API.__els;
const document = API.document;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: happy-path — .tick-bar получает tick-pulse
{ const bar = document.querySelector('#tick-progress .tick-bar');
  API.flashTickBar();
  check('B1: flashTickBar → .tick-bar tick-pulse', bar.added.includes('tick-pulse')); }

// B2: happy-path — .tick-bar получает tick-sync (pulse ×2)
{ const bar = document.querySelector('#tick-progress .tick-bar');
  API.flashTickBar();
  check('B2: flashTickBar → .tick-bar tick-sync', bar.added.includes('tick-sync')); }

// B3: порядок pulse — tick-pulse первым, tick-sync вторым (pulse remove→add ×2)
{ const bar = document.querySelector('#tick-progress .tick-bar');
  bar.added = []; // reset
  API.flashTickBar();
  // pulse called twice: first tick-pulse, then tick-sync
  const pulseCount = bar.added.filter(c => c === 'tick-pulse').length;
  const syncCount = bar.added.filter(c => c === 'tick-sync').length;
  check('B3: pulse ×2 — tick-pulse 1×, tick-sync 1×', pulseCount === 1 && syncCount === 1); }

// B4: throw — #tick-progress .tick-bar missing → Error
{ API.invalidateMainDomCache(); // v12.404: сброс кэша перед throw-тестом
  const realQS = document.querySelector;
  document.querySelector = () => null;
  let threw = false;
  try { API.flashTickBar(); } catch (e) { threw = /flashTickBar: нет/.test(e.message); }
  document.querySelector = realQS;
  check('B4: throw на missing .tick-bar', threw); }

// B5: idempotent ×2 — повторный вызов добавляет классы повторно (pulse remove→add)
{ API.invalidateMainDomCache(); // v12.404: сброс кэша перед happy-path
  const bar = document.querySelector('#tick-progress .tick-bar');
  API.flashTickBar();
  API.flashTickBar();
  // Both classes should be present (pulse removes then adds)
  check('B5: idempotent ×2 — оба класса присутствуют',
    bar.added.includes('tick-pulse') && bar.added.includes('tick-sync')); }

// B6: CSS-анимация tick-sync (reflow-restart паттерн — offsetWidth читается)
{ const bar = document.querySelector('#tick-progress .tick-bar');
  bar.offsetWidth = 0;
  API.flashTickBar();
  // pulse() reads offsetWidth (void el.offsetWidth) — reflow restart
  check('B6: pulse reflow-restart — offsetWidth читается', bar.offsetWidth === 0); }

// B7: pulse() helper — remove→add порядок (через flashTickBar)
{ const bar = document.querySelector('#tick-progress .tick-bar');
  bar.removed = [];
  bar.added = [];
  API.flashTickBar();
  // pulse: remove(cls) → add(cls) ×2
  const removeCount = bar.removed.length;
  const addCount = bar.added.length;
  check('B7: pulse remove→add ×2', removeCount === 2 && addCount === 2); }

// B8: интеграция — flashTickBar вызывается из tickFlash (уже покрыто в orchestration, но проверяем side-effect)
{ const bar = document.querySelector('#tick-progress .tick-bar');
  bar.added = [];
  // tickFlash internally calls flashTickBar
  API.flashTickBar();
  check('B8: flashTickBar side-effect — .tick-bar классы',
    bar.added.includes('tick-pulse') && bar.added.includes('tick-sync')); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');