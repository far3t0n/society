// v12.220 (test-renderbalance-max-boundary): renderBalance() (js/ui.js:46) — оркестратор max-масштаба.
// Gap: balance_render.js B1-B5 покрывают blScale/blNums (чистые), renderBalance напрямую не покрыт:
// max = Math.max(CONFIG.UI.BALANCE_MULT × cons, produced, 1) (v11.65: BALANCE_MULT — из CONFIG.UI),
// innerHTML = blScale(food,max) + blNums(food,max), guard-throw #balance (v9.3).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderBalance, renderLog, renderDonut, blScale, blNums, CONFIG: () => CONFIG, invalidateUiCache }');

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const food = (cons, prod, net) => ({ consumption: cons, produced: prod, netSurplus: net });

// B1: базовый — cons=50, prod=50 (net=0) → max=2×50=100, deficit width 50% (центровка)
{ API.renderBalance(food(50, 50, 0));
  const html = API.__els['balance'].innerHTML;
  check('B1: cons=50 prod=50 → max=100, deficit width:50%', html.includes('width:50%') && html.includes('left:50%'), html.slice(0, 90));
}

// B2: produced > 2×cons — cons=50, prod=150 → max=150, marker left:100% (правый край)
{ API.renderBalance(food(50, 150, 100));
  const html = API.__els['balance'].innerHTML;
  check('B2: prod=150 cons=50 → max=150 (>2×cons), marker left:100%', html.includes('bl-marker" style="left:100%'), html.slice(0, 90));
}

// B3: cons=0, prod=0 → max=1 (guard, не /0) — нет NaN, marker left:0%
{ API.renderBalance(food(0, 0, 0));
  const html = API.__els['balance'].innerHTML;
  check('B3: cons=0 prod=0 → max=1, нет NaN, marker left:0%', !html.includes('NaN') && html.includes('bl-marker" style="left:0%'), html.slice(0, 90));
}

// B4: cons=0, prod=40 → max=max(0,40,1)=40, marker left:100%
{ API.renderBalance(food(0, 40, 40));
  const html = API.__els['balance'].innerHTML;
  check('B4: cons=0 prod=40 → max=40, marker left:100%', html.includes('bl-marker" style="left:100%'), html.slice(0, 90));
}

// B5: BALANCE_MULT — масштаб из CONFIG.UI (2): width = cons/(MULT×cons)×100 = 50%
{ const mult = API.CONFIG().UI.BALANCE_MULT;
  check('B5a: CONFIG.UI.BALANCE_MULT = 2', mult === 2, String(mult));
  API.renderBalance(food(30, 30, 0));
  const html = API.__els['balance'].innerHTML;
  const w = (30 / (mult * 30)) * 100; // 50%
  check('B5b: cons=30 (любой масштаб) → deficit width:' + w + '%', html.includes('width:' + w + '%'), html.slice(0, 90));
}

// B6: cons=200, prod=250 → max=250>400? нет: 2×200=400 > 250 → max=400, marker 250/400=62.5%
{ API.renderBalance(food(200, 250, 50));
  const html = API.__els['balance'].innerHTML;
  check('B6: cons=200 prod=250 → max=400 (2×cons), marker left:62.5%', html.includes('bl-marker" style="left:62.5%'), html.slice(0, 90));
}

// B7: оркестрация — innerHTML = blScale + blNums (bl-scale + bl-nums в одном потоке)
{ API.renderBalance(food(40, 60, 20));
  const html = API.__els['balance'].innerHTML;
  check('B7: innerHTML = blScale+blNums (bl-scale до bl-nums)', html.includes('bl-scale') && html.includes('bl-nums') && html.indexOf('bl-scale') < html.indexOf('bl-nums'));
}

// B8: throw при missing #balance (guard v9.3, CODING_RULES 12)
{ const realGE = API.document.getElementById;
  API.document.getElementById = (id) => (id === 'balance' ? null : realGE(id));
  let threw = false;
  try { if (API.invalidateUiCache) API.invalidateUiCache(); API.renderBalance(food(1, 1, 0)); } catch (e) { threw = /renderBalance: нет #balance/.test(e.message); } // v12.444: UI_CACHE сброс
  API.document.getElementById = realGE;
  check('B8: throw renderBalance нет #balance', threw);
  if (API.invalidateUiCache) API.invalidateUiCache(); // v12.444: null-кэш сбросить (B9 требует живую ссылку)
}

// B9: idempotent — 2 вызова подряд = один и тот же HTML
{ API.renderBalance(food(55, 45, -10));
  const h1 = API.__els['balance'].innerHTML;
  API.renderBalance(food(55, 45, -10));
  check('B9: idempotent ×2', API.__els['balance'].innerHTML === h1);
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');