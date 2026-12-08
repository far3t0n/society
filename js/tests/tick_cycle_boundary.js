// test-tick-cycle: часы с покраской круга (макет A3, v12.202 ui-tick-cycle-implement).
// makeAPI: tick-cycle.js + main.js (init → initTickCycle, gameTick → tickFlash → resetTickCycle).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js', 'main.js'], '{ CYCLE_MS, initTickCycle, resetTickCycle, tick: gameTick, TICK_MS: CONFIG.TICK_MS, invalidateTickCycleCache }');
const __els = API.__els;
const intervals = API.intervals;
const paint = __els['tick-cycle-paint'];
const hand = __els['tick-cycle-hand'];

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// C1: константа CYCLE_MS = CONFIG.TICK_MS (v12.206: единая точка, было 4000 — рассинхрон 4×тикам)
check('C1: CYCLE_MS = CONFIG.TICK_MS (1000)', API.CYCLE_MS === API.TICK_MS);
check('C1: CYCLE_MS = 1000', API.CYCLE_MS === 1000);

// C2: initTickCycle — дуга пуста (565), стрелка 0°, animation infinite (v12.274: transition → animation)
{ API.initTickCycle();
  check('C2: init — paint dashoffset=565', paint.style.strokeDashoffset === '565');
  check('C2: init — hand rotate(0deg)', hand.style.transform === 'rotate(0deg)');
  check('C2: init — paint animation = tick-paint 1000ms linear infinite', paint.style.animation === 'tick-paint 1000ms linear infinite');
  check('C2: init — hand animation = tick-hand 1000ms linear infinite', hand.style.animation === 'tick-hand 1000ms linear infinite');
}

// C3: resetTickCycle — синхронизация с тиком: animation-play-state paused → reflow → running (v12.274)
{ API.resetTickCycle();
  check('C3: reset — paint animationPlayState = running', paint.style.animationPlayState === 'running');
  check('C3: reset — hand animationPlayState = running', hand.style.animationPlayState === 'running');
  check('C3: reset — paint dashoffset=565 (reflow сброс)', paint.style.strokeDashoffset === '565');
  check('C3: reset — hand rotate(0deg) (reflow сброс)', hand.style.transform === 'rotate(0deg)');
}

// C4: gameTick → tickFlash → resetTickCycle (сброс в момент тика, синхронно)
{ const t0 = intervals.length;
  API.tick();
  check('C4: gameTick — интервалов не добавилось', intervals.length === t0);
  check('C4: gameTick → tickFlash — resetTickCycle (animationPlayState running)', paint.style.animationPlayState === 'running');
  check('C4: gameTick → tickFlash — resetTickCycle (dashoffset 565)', paint.style.strokeDashoffset === '565');
}

// C5: idempotent — повторный reset не ломает состояние
{ API.resetTickCycle(); API.resetTickCycle();
  check('C5: reset ×2 — animationPlayState running (idempotent)', paint.style.animationPlayState === 'running');
  check('C5: reset ×2 — paint dashoffset=565', paint.style.strokeDashoffset === '565');
}

// C6: HTML — узлы часов присутствуют (index.html, statический скелет)
{ const fs = require('fs'), path = require('path');
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
  check('C6: HTML #tick-cycle-paint (дуга покраски)', html.includes('id="tick-cycle-paint"'));
  check('C6: HTML #tick-cycle-hand (часовая стрелка)', html.includes('id="tick-cycle-hand"'));
  check('C6: HTML #tick-cycle-base (базовый круг)', html.includes('id="tick-cycle-base"'));
  check('C6: HTML #tick-cycle-dot (центральная точка)', html.includes('id="tick-cycle-dot"'));
  check('C6: HTML 12 засечек (line ×12+)', (html.match(/<line x1="/g) || []).length >= 12);
  check('C6: HTML без солнца/луны (v12.192)', !html.includes('cycle-sun') && !html.includes('cycle-moon'));
  check('C6: HTML dasharray=565 (периметр r=90)', html.includes('stroke-dasharray="565"'));
}

// C7: throw-пути (CODING_RULES 12)
// v12.417: getCycleEl кэширует результат (в т.ч. null) — перед каждым hide сбрасываем кэш,
// иначе cache-hit минует monkey-patch getElementById.
{ const realGE = API.document.getElementById;
  API.invalidateTickCycleCache();
  API.document.getElementById = (id) => (id === 'tick-cycle-paint' ? null : realGE(id));
  let threw = false;
  try { API.initTickCycle(); } catch (e) { threw = e.message.includes('нет #tick-cycle-paint'); }
  check('C7: throw initTickCycle нет #tick-cycle-paint', threw);
  API.invalidateTickCycleCache();
  API.document.getElementById = (id) => (id === 'tick-cycle-hand' ? null : realGE(id));
  threw = false;
  try { API.initTickCycle(); } catch (e) { threw = e.message.includes('нет #tick-cycle-hand'); }
  check('C7: throw initTickCycle нет #tick-cycle-hand', threw);
  API.invalidateTickCycleCache();
  API.document.getElementById = (id) => (id === 'tick-cycle-paint' ? null : realGE(id));
  threw = false;
  try { API.resetTickCycle(); } catch (e) { threw = e.message.includes('нет #tick-cycle-paint'); }
  check('C7: throw resetTickCycle нет #tick-cycle-paint', threw);
  API.invalidateTickCycleCache();
  API.document.getElementById = (id) => (id === 'tick-cycle-hand' ? null : realGE(id));
  threw = false;
  try { API.resetTickCycle(); } catch (e) { threw = e.message.includes('нет #tick-cycle-hand'); }
  check('C7: throw resetTickCycle нет #tick-cycle-hand', threw);
  API.document.getElementById = realGE;
  API.invalidateTickCycleCache(); // v12.417: сброс после throw-секции (кэш мог содержат null)
}

// C8: main.js wiring — initTickCycle до первого тика, resetTickCycle в tickFlash
{ const fs = require('fs'), path = require('path');
  const main = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
  check('C8: main.js — initTickCycle() до setInterval', main.indexOf("if (typeof initTickCycle === 'function') initTickCycle();") < main.indexOf('setInterval(gameTick'));
  check('C8: main.js — resetTickCycle() в tickFlash', main.includes('if (typeof resetTickCycle === \'function\') resetTickCycle();'));
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');