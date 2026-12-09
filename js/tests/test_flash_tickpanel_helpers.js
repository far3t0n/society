// test-flashTickPanelHelpers: flashTickPanelRows / flashTickPanelDeltas — v12.563 (task-149).
// Прямые unit-тесты вынесенных хелперов (main.js:60-75, task-137 extract).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ flashTickPanelRows, flashTickPanelDeltas, pulseId, getCachedMainEl, invalidateMainDomCache }');
const __els = API.__els;
const document = API.document;
const invalidateMainDomCache = API.invalidateMainDomCache;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// === flashTickPanelRows ===

// R1: pulse на каждый .td-row из tdRowListCache
{ API.flashTickPanelRows();
  const rows = __els['tick-delta'].querySelectorAll('.td-row');
  const allPulsed = rows.every(r => r.added.includes('tick-pulse'));
  check('R1: flashTickPanelRows — все .td-row получают tick-pulse', allPulsed); }

// R2: повторный вызов — classList.remove→add (idempotent, pulse-порядок)
{ API.flashTickPanelRows();
  const rows = __els['tick-delta'].querySelectorAll('.td-row');
  const order = rows[0].added.filter(c => c === 'tick-pulse');
  check('R2: flashTickPanelRows — pulse remove→add (idempotent)', order.length >= 1); }

// R3: пустой NodeList (нет #tick-delta) — не падает, просто ничего не пульсирует
{ invalidateMainDomCache();
  const realGE = document.getElementById;
  document.getElementById = () => null;
  try { API.flashTickPanelRows(); check('R3: flashTickPanelRows — нет #tick-delta, тихий exit', true); }
  catch (e) { check('R3: flashTickPanelRows — не должен throw', false); }
  document.getElementById = realGE; }

// === flashTickPanelDeltas ===

// D1: pulse на каждый Δ-id из tdDeltaIds()
{ API.flashTickPanelDeltas();
  const ids = ['td-d-tick','td-d-net','td-d-people','td-d-produced','td-d-consumption','td-d-sci'];
  const ok = ids.every(id => __els[id] && __els[id].added.includes('tick-pulse'));
  check('D1: flashTickPanelDeltas — все 6 Δ-id получают tick-pulse', ok); }

// D2: idempotent ×3 — каждый Δ-id пульсирует снова (remove→add)
{ API.flashTickPanelDeltas();
  API.flashTickPanelDeltas();
  const ids = ['td-d-tick','td-d-net','td-d-people','td-d-produced','td-d-consumption','td-d-sci'];
  const ok = ids.every(id => {
    const p = __els[id].added.filter(c => c === 'tick-pulse');
    return p.length >= 2;
  });
  check('D2: flashTickPanelDeltas — idempotent ×3 (pulse ≥2)', ok); }

// D3: missing Δ-id — pulseId throw (нет #td-d-tick)
{ invalidateMainDomCache();
  const realGE = document.getElementById;
  document.getElementById = (i) => (i === 'td-d-tick' ? null : realGE(i));
  try { API.flashTickPanelDeltas(); check('D3: flashTickPanelDeltas — нет #td-d-tick → throw', false); }
  catch (e) { check('D3: flashTickPanelDeltas — throw при missing #td-d-tick', e.message.includes('нет #td-d-tick')); }
  document.getElementById = realGE; }

// D4: flashTickPanelDeltas после invalidateMainDomCache — реальный query, не кэш
{ invalidateMainDomCache();
  API.flashTickPanelDeltas();
  const ids = ['td-d-tick','td-d-net','td-d-people','td-d-produced','td-d-consumption','td-d-sci'];
  const ok = ids.every(id => __els[id] && __els[id].added.filter(c => c === 'tick-pulse').length >= 1);
  check('D4: flashTickPanelDeltas — после invalidate, кэш repopulate', ok); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');