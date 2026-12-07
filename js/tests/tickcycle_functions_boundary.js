// test-tickcycle-functions: boundary tests for tick-cycle.js functions (P3 v12.264)
// Focus: initTickCycle/resetTickCycle direct unit tests + edge cases

const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js'], '{ CYCLE_MS, initTickCycle, resetTickCycle }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: initTickCycle — transition duration from CYCLE_MS (1000ms = CONFIG.TICK_MS)
{ API.initTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  const hand = API.document.getElementById('tick-cycle-hand');
  check('T1: init — paint transition uses CYCLE_MS', paint.style.transition.includes('1000ms'));
  check('T1: init — hand transition uses CYCLE_MS', hand.style.transition.includes('1000ms'));
}

// T2: initTickCycle — initial state dashoffset=565 (empty arc), transform=rotate(0deg)
{ API.initTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  const hand = API.document.getElementById('tick-cycle-hand');
  check('T2: init — dashoffset=565', paint.style.strokeDashoffset === '565');
  check('T2: init — transform=rotate(0deg)', hand.style.transform === 'rotate(0deg)');
}

// T3: resetTickCycle — reflow-restart pattern: remove transition → reset → restore
{ API.resetTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  const hand = API.document.getElementById('tick-cycle-hand');
  check('T3: reset — transition restored after reset', paint.style.transition.includes('1000ms'));
  check('T3: reset — dashoffset=0 (cycle restart)', paint.style.strokeDashoffset === '0');
  check('T3: reset — transform=rotate(360deg)', hand.style.transform === 'rotate(360deg)');
}

// T4: initTickCycle → resetTickCycle → initTickCycle sequence (multiple cycles)
{ API.initTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  const initial = paint.style.strokeDashoffset;
  API.resetTickCycle();
  const reset = paint.style.strokeDashoffset;
  API.initTickCycle();
  check('T4: sequence — init/reset/init states distinct', initial !== reset);
  check('T4: sequence — final state = initial', paint.style.strokeDashoffset === initial);
}

// T5: throw-path initTickCycle missing #tick-cycle-paint (CODING_RULES 12 guard)
{ const realGE = API.document.getElementById;
  API.document.getElementById = (id) => (id === 'tick-cycle-paint' ? null : realGE(id));
  let threw = false;
  try { API.initTickCycle(); } catch (e) { threw = e.message.includes('нет #tick-cycle-paint'); }
  check('T5: throw initTickCycle missing #tick-cycle-paint', threw);
  API.document.getElementById = realGE; }

// T6: throw-path initTickCycle missing #tick-cycle-hand
{ const realGE = API.document.getElementById;
  API.document.getElementById = (id) => (id === 'tick-cycle-hand' ? null : realGE(id));
  let threw = false;
  try { API.initTickCycle(); } catch (e) { threw = e.message.includes('нет #tick-cycle-hand'); }
  check('T6: throw initTickCycle missing #tick-cycle-hand', threw);
  API.document.getElementById = realGE; }

// T7: throw-path resetTickCycle missing #tick-cycle-paint
{ const realGE = API.document.getElementById;
  API.document.getElementById = (id) => (id === 'tick-cycle-paint' ? null : realGE(id));
  let threw = false;
  try { API.resetTickCycle(); } catch (e) { threw = e.message.includes('нет #tick-cycle-paint'); }
  check('T7: throw resetTickCycle missing #tick-cycle-paint', threw);
  API.document.getElementById = realGE; }

// T8: throw-path resetTickCycle missing #tick-cycle-hand
{ const realGE = API.document.getElementById;
  API.document.getElementById = (id) => (id === 'tick-cycle-hand' ? null : realGE(id));
  let threw = false;
  try { API.resetTickCycle(); } catch (e) { threw = e.message.includes('нет #tick-cycle-hand'); }
  check('T8: throw resetTickCycle missing #tick-cycle-hand', threw);
  API.document.getElementById = realGE; }

// T9: idempotent initTickCycle ×2
{ API.initTickCycle(); API.initTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  const hand = API.document.getElementById('tick-cycle-hand');
  check('T9: init ×2 — dashoffset stable', paint.style.strokeDashoffset === '565');
  check('T9: init ×2 — transform stable', hand.style.transform === 'rotate(0deg)');
}

// T10: idempotent resetTickCycle ×2
{ API.resetTickCycle(); API.resetTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  const hand = API.document.getElementById('tick-cycle-hand');
  check('T10: reset ×2 — dashoffset stable', paint.style.strokeDashoffset === '0');
  check('T10: reset ×2 — transform stable', hand.style.transform === 'rotate(360deg)');
}

// T11: CYCLE_MS = 1000 (CONFIG.TICK_MS single point, v12.206)
check('T11: CYCLE_MS === 1000', API.CYCLE_MS === 1000);

// T12: CYCLE_MS derived from CONFIG.TICK_MS (single source of truth)
// Note: CYCLE_MS = CONFIG.TICK_MS is checked in tick_cycle_boundary.js C1
check('T12: CYCLE_MS constant exists', typeof API.CYCLE_MS === 'number');
check('T12: CYCLE_MS is positive', API.CYCLE_MS > 0);

// T13: transition strings exact match
{ API.initTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  const hand = API.document.getElementById('tick-cycle-hand');
  check('T13: init — paint transition exact', paint.style.transition === 'stroke-dashoffset 1000ms linear');
  check('T13: init — hand transition exact', hand.style.transition === 'transform 1000ms linear');
}

// T14: reset transition sequence (none → restore)
{ API.resetTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  const hand = API.document.getElementById('tick-cycle-hand');
  // After reset, transitions should be restored (not 'none')
  check('T14: reset — paint transition not none', paint.style.transition !== 'none');
  check('T14: reset — hand transition not none', hand.style.transition !== 'none');
}

// T15: dashoffset values are strings (DOM style API)
{ API.initTickCycle();
  const paint = API.document.getElementById('tick-cycle-paint');
  check('T15: init — dashoffset is string', typeof paint.style.strokeDashoffset === 'string');
  API.resetTickCycle();
  check('T15: reset — dashoffset is string', typeof paint.style.strokeDashoffset === 'string');
}

// T16: transform values are strings (DOM style API)
{ API.initTickCycle();
  const hand = API.document.getElementById('tick-cycle-hand');
  check('T16: init — transform is string', typeof hand.style.transform === 'string');
  API.resetTickCycle();
  check('T16: reset — transform is string', typeof hand.style.transform === 'string');
}

process.exit(failures);
