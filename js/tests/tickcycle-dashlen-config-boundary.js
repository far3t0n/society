// test-tickcycle-dashlen-config-boundary: CONFIG.TICK_CYCLE.DASH_LEN — единая точка (task 025, v12.486).
// Проверяет: значение 565 (регрессия), источник из CONFIG, отсутствие literals '565' в tick-cycle.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['tick-cycle.js', 'main.js'], '{ CYCLE_MS, DASH_LEN, initTickCycle, resetTickCycle, tick: gameTick, TICK_MS: CONFIG.TICK_MS, TICK_CYCLE: CONFIG.TICK_CYCLE, invalidateTickCycleCache }');
const __els = API.__els;
const paint = __els['tick-cycle-paint'];
const hand = __els['tick-cycle-hand'];

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: DASH_LEN === 565 (регрессия значения — периметр r=90, stroke-dasharray="565")
check('T1: CONFIG.TICK_CYCLE.DASH_LEN === 565', API.TICK_CYCLE.DASH_LEN === 565);
check('T1: tick-cycle.js DASH_LEN === "565"', API.DASH_LEN === '565');

// T2: initTickCycle использует CONFIG.DASH_LEN (dashoffset = '565')
{ API.initTickCycle();
  check('T2: init — paint dashoffset = DASH_LEN (565)', paint.style.strokeDashoffset === '565');
}

// T3: resetTickCycle использует CONFIG.DASH_LEN (dashoffset = '565')
{ API.resetTickCycle();
  check('T3: reset — paint dashoffset = DASH_LEN (565)', paint.style.strokeDashoffset === '565');
}

// T4: idempotent — повторный reset не ломает dashoffset
{ API.resetTickCycle(); API.resetTickCycle();
  check('T4: reset ×2 — dashoffset = DASH_LEN (565)', paint.style.strokeDashoffset === '565');
}

// T5: gameTick → tickFlash → resetTickCycle (dashoffset = DASH_LEN)
{ API.tick();
  check('T5: gameTick → resetTickCycle — dashoffset = DASH_LEN (565)', paint.style.strokeDashoffset === '565');
}

// T6: В файле tick-cycle.js нет literals '565' (только DASH_LEN из CONFIG)
{ const fs = require('fs'), path = require('path');
  const src = fs.readFileSync(path.join(__dirname, '..', 'tick-cycle.js'), 'utf8');
  // Ищем '565' в кавычках (строковый литерал) — не в комментариях
  const hasLiteral = /['"]\s*565\s*['"]/.test(src);
  check('T6: tick-cycle.js — нет literals 565 в коде (только DASH_LEN)', !hasLiteral);
}

// T7: tick-cycle.js экспортирует DASH_LEN
check('T7: tick-cycle.js exports DASH_LEN', API.DASH_LEN !== undefined);

// T8: HTML dasharray=565 синхронно с CONFIG (регрессия значения)
{ const fs = require('fs'), path = require('path');
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
  check('T8: HTML stroke-dasharray="565" (синхронно с CONFIG.DASH_LEN)', html.includes('stroke-dasharray="565"'));
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');