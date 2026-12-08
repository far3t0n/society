// test-flashexternals-throw-boundary: flashExternals() throw-ветки guard'ов TARGETS 2-6.
// v12.333 (P3, сгенерированная): Gap — main_tickflash.js ловит throw только ПЕРВОГО узла
// (#tick, глобальный stub getElementById=()=>null); guard'ы #hex-home/#people-d/#donut/
// #eq-fill/#balance (CODING_RULES 12) недостижимы. Здесь: поочерёдный null каждого узла.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ flashExternals, pulse, invalidateMainDomCache }');
const __els = API.__els;

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail !== undefined ? ' [' + detail + ']' : '')); }
}
function threwMsg(fn) {
    try { fn(); return null; } catch (e) { return e.message; }
}

const realGE = API.document.getElementById;
// per-id null: остальные узлы остаются (AUTO_IDS создаёт их лениво)
function withMissing(id, fn) {
    API.invalidateMainDomCache(); // v12.404: сброс кэша перед каждым throw-тестом
    API.document.getElementById = (gid) => gid === id ? null : realGE(gid);
    try { return fn(); } finally { API.document.getElementById = realGE; }
}

// T1: #hex-home missing → throw 'нет #hex-home' (узел 2 TARGETS)
{ const msg = withMissing('hex-home', () => threwMsg(() => API.flashExternals()));
  check('T1: null #hex-home → throw "нет #hex-home"', msg !== null && msg.includes('нет #hex-home'), msg); }

// T2: #people-d missing → throw 'нет #people-d' (узел 3)
{ const msg = withMissing('people-d', () => threwMsg(() => API.flashExternals()));
  check('T2: null #people-d → throw "нет #people-d"', msg !== null && msg.includes('нет #people-d'), msg); }

// T3: #donut missing → throw 'нет #donut' (узел 4, v12.132)
{ const msg = withMissing('donut', () => threwMsg(() => API.flashExternals()));
  check('T3: null #donut → throw "нет #donut"', msg !== null && msg.includes('нет #donut'), msg); }

// T4: #eq-fill missing → throw 'нет #eq-fill' (узел 5, v12.132)
{ const msg = withMissing('eq-fill', () => threwMsg(() => API.flashExternals()));
  check('T4: null #eq-fill → throw "нет #eq-fill"', msg !== null && msg.includes('нет #eq-fill'), msg); }

// T5: #balance missing → throw 'нет #balance' (узел 6)
{ const msg = withMissing('balance', () => threwMsg(() => API.flashExternals()));
  check('T5: null #balance → throw "нет #balance"', msg !== null && msg.includes('нет #balance'), msg); }

// T6: все 6 узлов на месте → не throw + каждый получил свой класс (happy-path регресс)
{ API.invalidateMainDomCache(); // v12.404: сброс кэша для happy-path
  let crashed = null;
  try { API.flashExternals(); } catch (e) { crashed = e.message; }
  check('T6a: все узлы → не throw', crashed === null, crashed);
  const cls = { 'tick': 'tick-pulse', 'hex-home': 'tick-pulse', 'people-d': 'tick-pulse',
                'donut': 'tick-pulse', 'eq-fill': 'eq-pulse-tick', 'balance': 'bl-flash' };
  const allPulsed = Object.entries(cls).every(([id, c]) => __els[id] && __els[id].added.includes(c));
  check('T6b: все 6 TARGETS получили класс', allPulsed); }

console.log('');
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);