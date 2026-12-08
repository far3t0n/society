// v12.212 (test-rendercoremeta-boundary): renderCoreMeta() — 0 direct unit-coverage
// (только transitively через renderCoreResources + layout-текст). M1-M5.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, tick: gameTick, DEFAULT: () => DEFAULT_STATE, renderCoreMeta, renderCoreTick, renderCoreVersion, CONFIG: () => CONFIG, invalidateCoreEls }'); // v12.441: invalidateCoreEls — сброс CORE_ELS перед throw-тестами
const __els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// M1: renderCoreMeta(false) — renderCoreTick(false) + renderCoreVersion (tick + version обновлены)
{ API.setState({ ...API.DEFAULT(), tick: 7 });
  API.renderCoreMeta(false);
  check('M1: renderCoreMeta(false) — tick=7 → "7"', String(__els['tick'].textContent) === '7');
  check('M1: renderCoreMeta(false) — version = "Society ' + API.CONFIG().VERSION + '"', String(__els['version'].textContent) === 'Society ' + API.CONFIG().VERSION);
  check('M1: renderCoreMeta(false) — title = "Society ' + API.CONFIG().VERSION + '"', API.document.title === 'Society ' + API.CONFIG().VERSION);
}

// M2: renderCoreMeta(true) — noTick-ветка (tick-бейдж пустой)
{ API.renderCoreMeta(true);
  check('M2: renderCoreMeta(true) — tick-бейдж пустой', __els['tick'].className === 'st-delta');
  check('M2: renderCoreMeta(true) — version всё ещё ок', String(__els['version'].textContent) === 'Society ' + API.CONFIG().VERSION);
}

// M3: renderCoreMeta после gameTick — tick актуален
{ API.setState({ ...API.DEFAULT(), tick: 0 });
  API.tick(); // gameTick → state.tick = 1
  API.renderCoreMeta(false);
  check('M3: renderCoreMeta после gameTick — tick=1', String(__els['tick'].textContent) === '1');
}

// M4: throw при missing #tick (через renderCoreTick в renderCoreMeta)
{ const realGE = API.document.getElementById;
  if (API.invalidateCoreEls) API.invalidateCoreEls(); // v12.441: cache сброс перед throw-тестом
  API.document.getElementById = (id) => (id === 'tick' ? null : realGE(id));
  let threw = false;
  try { API.renderCoreMeta(false); } catch (e) { threw = e.message.includes('renderCoreTick: нет #tick'); }
  check('M4: throw renderCoreMeta нет #tick', threw);
  API.document.getElementById = realGE; }

// M5: throw при missing #version (через renderCoreVersion в renderCoreMeta)
{ const realGE = API.document.getElementById;
  if (API.invalidateCoreEls) API.invalidateCoreEls(); // v12.441: cache сброс
  API.document.getElementById = (id) => (id === 'version' ? null : realGE(id));
  let threw = false;
  try { API.renderCoreMeta(false); } catch (e) { threw = e.message.includes('renderCoreVersion: нет #version'); }
  check('M5: throw renderCoreMeta нет #version', threw);
  API.document.getElementById = realGE; }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');