// test-resetCycle-helpers: resetCycleAnim / resetCycleStyle — v12.565 (task-243).
// Прямые unit-тесты вынесенных хелперов (tick-cycle.js:52-60, task-239 refactor split).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js'], '{ resetCycleAnim, resetCycleStyle, DASH_LEN, cycleDomCache }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === resetCycleAnim ===

// A1: animationPlayState = 'paused' для paint и hand
{ const paint = { style: {} }, hand = { style: {} };
  API.resetCycleAnim(paint, hand, 'paused');
  check('A1: resetCycleAnim — paint.style.animationPlayState = paused', paint.style.animationPlayState === 'paused');
  check('A2: resetCycleAnim — hand.style.animationPlayState = paused', hand.style.animationPlayState === 'paused'); }

// A3: animationPlayState = 'running' для paint и hand
{ const paint = { style: {} }, hand = { style: {} };
  API.resetCycleAnim(paint, hand, 'running');
  check('A3: resetCycleAnim — paint.style.animationPlayState = running', paint.style.animationPlayState === 'running');
  check('A4: resetCycleAnim — hand.style.animationPlayState = running', hand.style.animationPlayState === 'running'); }

// A5: state параметр пробрасывается как есть (не нормализуется)
{ const paint = { style: {} }, hand = { style: {} };
  API.resetCycleAnim(paint, hand, 'custom-state');
  check('A5: resetCycleAnim — custom state пробрасывается', paint.style.animationPlayState === 'custom-state' && hand.style.animationPlayState === 'custom-state'); }

// A6: idempotent ×3 — состояние перезаписывается каждый раз
{ const paint = { style: {} }, hand = { style: {} };
  API.resetCycleAnim(paint, hand, 'running');
  API.resetCycleAnim(paint, hand, 'paused');
  API.resetCycleAnim(paint, hand, 'running');
  check('A6: resetCycleAnim — idempotent ×3, последнее состояние running', paint.style.animationPlayState === 'running' && hand.style.animationPlayState === 'running'); }

// === resetCycleStyle ===

// S1: strokeDashoffset = DASH_LEN (565)
{ const paint = { style: {} }, hand = { style: {} };
  API.resetCycleStyle(paint, hand);
  check('S1: resetCycleStyle — paint.style.strokeDashoffset = DASH_LEN', paint.style.strokeDashoffset === API.DASH_LEN);
  check('S2: resetCycleStyle — DASH_LEN значение корректно (565)', API.DASH_LEN === '565'); }

// S3: transform = 'rotate(0deg)' для hand
{ const paint = { style: {} }, hand = { style: {} };
  API.resetCycleStyle(paint, hand);
  check('S3: resetCycleStyle — hand.style.transform = rotate(0deg)', hand.style.transform === 'rotate(0deg)'); }

// S4: idempotent ×3 — состояние перезаписывается
{ const paint = { style: {} }, hand = { style: {} };
  API.resetCycleStyle(paint, hand);
  API.resetCycleStyle(paint, hand);
  API.resetCycleStyle(paint, hand);
  check('S4: resetCycleStyle — idempotent ×3', paint.style.strokeDashoffset === API.DASH_LEN && hand.style.transform === 'rotate(0deg)'); }

// S5: resetCycleStyle не трогает paint.style.transform (только hand)
{ const paint = { style: { transform: 'rotate(45deg)' } }, hand = { style: {} };
  API.resetCycleStyle(paint, hand);
  check('S5: resetCycleStyle — paint.style.transform не изменён', paint.style.transform === 'rotate(45deg)'); }

// S6: resetCycleStyle не трогает hand.style.strokeDashoffset (только paint)
{ const paint = { style: {} }, hand = { style: { strokeDashoffset: '100' } };
  API.resetCycleStyle(paint, hand);
  check('S6: resetCycleStyle — hand.style.strokeDashoffset не изменён', hand.style.strokeDashoffset === '100'); }

// === Интеграция: resetCycleAnim + resetCycleStyle вместе ===

// I1: полный reset (anim paused → style reset → anim running) — как в resetTickCycle
{ const paint = { style: {} }, hand = { style: {} };
  API.resetCycleAnim(paint, hand, 'paused');
  API.resetCycleStyle(paint, hand);
  API.resetCycleAnim(paint, hand, 'running');
  const ok = paint.style.animationPlayState === 'running' &&
             hand.style.animationPlayState === 'running' &&
             paint.style.strokeDashoffset === API.DASH_LEN &&
             hand.style.transform === 'rotate(0deg)';
  check('I1: полный reset — все свойства корректны', ok); }

// I2: порядок вызовов критичен — style ДО anim running (иначе анимация перезапустит с новыми стилями)
{ const paint = { style: {} }, hand = { style: {} };
  // Неправильный порядок: anim running → style reset
  API.resetCycleAnim(paint, hand, 'running');
  API.resetCycleStyle(paint, hand);
  // Проверяем, что свойства установлены (хотя порядок нарушен)
  const ok = paint.style.animationPlayState === 'running' &&
             paint.style.strokeDashoffset === API.DASH_LEN;
  check('I2: нарушенный порядок — свойства всё равно установлены', ok); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');