// v12.470 (generated): renderHint() — ветка next=null (все maxed) + terr-gate.
// Gap: hintcap_boundary H1-H3 = cap-текст через renderHint + fmtFloor; hint_subfunctions
// H1-H15 = прямые hintCapReached/hintMaxedAll. НЕ покрыто (этот файл):
//   - terr-gate граница: terr=MAX+1 (гиперборей) → maxed-текст при люди>>cap (strict <)
//   - ready-ветка при terr=MAX (terr-gate не влияет на ready)
//   - idempotent/purity для maxed-текста renderHint (hintcap H3b — только текст)
//   - переключение веток ready→cap→maxed (3 разных state → 3 разных текста)
// ФАКТ v12.470: при terr<MAX next!=null (terr-cost существует) → ready доминирует;
// cap-текст через renderHint недостижим при next=null (hintcap H2c — повторён как G1).
// Код не тронут (только тест).

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, renderHint, nextTarget, CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const base = () => ({ people: 100, territoryLevel: 0, yieldLevel: 0, science: 0, literacyLevel: 0, priests: 0, woodWorkers: 0, tick: 0, runSci: 0, prestige: 0 });
const MAXT = API.CONFIG.TERR.MAX_LEVEL; // 10

// G1: terr=MAX, next=null, люди за упором (500>380) → maxed-текст (FACT: cap-ветка
// недостижима при next=null — gate terr<MAX всегда false; повтор hintcap H2c как контракт)
{ API.setState({ ...base(), people: 500, literacyLevel: 400, yieldLevel: 40, territoryLevel: MAXT });
  API.renderHint(380);
  const h = API.el('hint');
  check('G1: terr=MAX, people=500>cap → maxed-текст ✅ (cap-ветка недостижима при next=null)', h.textContent.includes('✅') && !h.textContent.includes('🧱')); }

// G2: terr=MAX (граница), next=null, люди=cap → maxed-текст (строгий >)
{ API.setState({ ...base(), people: 380, literacyLevel: 400, yieldLevel: 40, territoryLevel: MAXT });
  API.renderHint(380);
  const h = API.el('hint');
  check('G2: terr=MAX, people=cap → maxed-текст ✅ (строгий >)', h.textContent.includes('✅') && !h.textContent.includes('🧱')); }

// G3: terr=MAX+1 (гиперборей) → maxed-текст (gate strict <, terr>MAX → false)
{ API.setState({ ...base(), people: 500, literacyLevel: 400, yieldLevel: 40, territoryLevel: MAXT + 1 });
  API.renderHint(380);
  const h = API.el('hint');
  check('G3: terr=MAX+1 → maxed-текст ✅ (gate <, не <=)', h.textContent.includes('✅') && !h.textContent.includes('🧱')); }

// G4: terr<MAX (0), lit/yld maxed → FACT ready-ветка (terr-cost существует → next!=null)
{ API.setState({ ...base(), people: 200, literacyLevel: 400, yieldLevel: 40, territoryLevel: 0 });
  API.renderHint(120);
  const h = API.el('hint');
  check('G4: terr=0, lit/yld maxed → ready 💡 🌍 (cap-текст недостижим при terr<MAX)', h.textContent.includes('💡') && h.textContent.includes('территория')); }

// G5: terr=MAX, next!=null (lit не maxed) → ready-ветка (terr-gate не влияет на ready)
{ API.setState({ ...base(), people: 200, literacyLevel: 0, yieldLevel: 40, territoryLevel: MAXT });
  API.renderHint(620);
  const h = API.el('hint');
  check('G5: terr=MAX, next!=null → ready 💡 (не maxed)', h.textContent.includes('💡') && !h.textContent.includes('✅')); }

// G6: terr=MAX, next=null, люди=0 (граница низа) → maxed (0>cap=false)
{ API.setState({ ...base(), people: 0, literacyLevel: 400, yieldLevel: 40, territoryLevel: MAXT });
  API.renderHint(0);
  const h = API.el('hint');
  check('G6: terr=MAX, people=0 → maxed-текст (0>0=false)', h.textContent.includes('✅')); }

// G7: idempotent ×2 при maxed-тексте renderHint
{ API.setState({ ...base(), people: 500, literacyLevel: 400, yieldLevel: 40, territoryLevel: MAXT });
  API.renderHint(380);
  const t1 = API.el('hint').textContent;
  API.renderHint(380);
  check('G7: idempotent ×2 (maxed-текст)', t1 === API.el('hint').textContent); }

// G8: idempotent ×3 при ready-тексте
{ API.setState({ ...base(), people: 200, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
  API.renderHint(120);
  const t1 = API.el('hint').textContent;
  API.renderHint(120);
  API.renderHint(120);
  check('G8: idempotent ×3 (ready-текст)', t1 === API.el('hint').textContent && t1.includes('💡')); }

// G9: purity — state не мутирован renderHint (maxed-текст)
{ API.setState({ ...base(), people: 500, literacyLevel: 400, yieldLevel: 40, territoryLevel: MAXT });
  const before = JSON.stringify(API.state());
  API.renderHint(380);
  check('G9: purity — state не мутирован (maxed-текст)', before === JSON.stringify(API.state())); }

// G10: purity — state не мутирован renderHint (ready-текст)
{ API.setState({ ...base(), people: 200, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
  const before = JSON.stringify(API.state());
  API.renderHint(120);
  check('G10: purity — state не мутирован (ready-текст)', before === JSON.stringify(API.state())); }

// G11: переключение веток — ready → maxed при смене state (next!=null → next=null)
{ API.setState({ ...base(), people: 200, literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
  API.renderHint(120);
  const t1 = API.el('hint').textContent;
  API.setState({ ...base(), people: 380, literacyLevel: 400, yieldLevel: 40, territoryLevel: MAXT });
  API.renderHint(380);
  const t2 = API.el('hint').textContent;
  check('G11: ready → maxed при смене state (не stale)', t1 !== t2 && t1.includes('💡') && t2.includes('✅')); }

// G12: terr=MAX+1, next!=null невозможен в live (level>=MAX исключаетterr из options) —
// но terr-gate в ready-ветке отсутствует: проверим что terr=MAX+1 + lit=0 → ready 💡
{ API.setState({ ...base(), people: 200, literacyLevel: 0, yieldLevel: 40, territoryLevel: MAXT + 1 });
  API.renderHint(620);
  const h = API.el('hint');
  check('G12: terr=MAX+1, lit=0 → ready 💡 (terr не в options, gate не мешает)', h.textContent.includes('💡') && !h.textContent.includes('✅')); }

console.log('---');
console.log('renderhint_branch_gate ' + (failures === 0 ? 'PASS' : 'FAIL: ' + failures + ' failures'));
process.exit(failures === 0 ? 0 : 1);