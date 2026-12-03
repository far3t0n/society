// test-state-save: saveState/loadState/resetGame — unit-тесты (v11.52).
// CODING_RULES 4: тест на каждую функцию. Headless, eval js в одном scope (паттерн game_core.js).
const fs = require('fs'), path = require('path');
const localStorage = { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v} };
const __els = {};
const document = { getElementById(id){ if (!__els[id]) __els[id] = { textContent:'', style:{}, disabled:false, innerHTML:'', addEventListener(){}, className:'', classList:{ add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(){ return { className:'' }; } };
global.setInterval = () => 0;
let confirmVal = true;
global.confirm = () => confirmVal;
const dir = path.join(__dirname, '..');
const files = ['config.js','state.js','actions.js','foodcap.js','territory.js','stick.js','game.js','prestige.js','progress.js','sliders.js','core.js','tickdelta.js','buttons.js','hint.js','ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f),'utf8')).join('\n');
const API = (new Function('localStorage','document',
  js + '\nreturn { state: () => state, setState: s => { state = s; }, saveState, loadState, resetGame, snapshot, lastTick, DEFAULT: () => DEFAULT_STATE, log: () => log, sanitize: sanitizeState, SAVE_KEY: () => CONFIG.SAVE_KEY() };'))(localStorage, document);

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// saveState: state → localStorage (JSON)
{ API.setState({ ...API.DEFAULT(), people: 77, science: 42 });
  API.saveState();
  const raw = localStorage.getItem(API.SAVE_KEY());
  check('saveState: JSON в localStorage под SAVE_KEY', raw !== null && JSON.parse(raw).people === 77 && JSON.parse(raw).science === 42); }

// loadState: пустой localStorage → DEFAULT
{ localStorage._d = {};
  const s = API.loadState();
  check('loadState: пустой localStorage → DEFAULT', JSON.stringify(s) === JSON.stringify(API.DEFAULT())); }

// loadState: валидный save → merge (только ключи save override)
{ localStorage._d[API.SAVE_KEY()] = JSON.stringify({ people: 55, tick: 99 });
  const s = API.loadState();
  check('loadState: merge — save override, отсутствующие = DEFAULT', s.people === 55 && s.tick === 99 && s.prestige === API.DEFAULT().prestige && s.priests === API.DEFAULT().priests); }

// loadState: corrupt JSON → DEFAULT (не crash)
{ let warned = false;
  const origWarn = console.warn;
  console.warn = () => { warned = true; };
  localStorage._d[API.SAVE_KEY()] = '{не json';
  const s = API.loadState();
  console.warn = origWarn;
  check('loadState: corrupt JSON → DEFAULT + warn, не crash', warned && JSON.stringify(s) === JSON.stringify(API.DEFAULT())); }

// resetGame: confirm → state = DEFAULT, log = [], saveState вызван
{ API.setState({ ...API.DEFAULT(), people: 200, prestige: 5 });
  localStorage._d[API.SAVE_KEY()] = '{"people":200,"prestige":5}';
  confirmVal = true;
  API.resetGame();
  const s = API.state();
  check('resetGame: confirm → state = DEFAULT', JSON.stringify(s) === JSON.stringify(API.DEFAULT()));
  check('resetGame: log очищен', API.log().length === 0);
  check('resetGame: saveState — localStorage = DEFAULT', JSON.parse(localStorage.getItem(API.SAVE_KEY())).people === API.DEFAULT().people); }

// resetGame: decline → ничего не меняет
{ API.setState({ ...API.DEFAULT(), people: 200 });
  confirmVal = false;
  API.resetGame();
  check('resetGame: decline — state не меняется', API.state().people === 200); }

// loadState: corrupt JSON → DEFAULT + warn (regression: try/catch жив)
{ let warned = false;
  const origWarn = console.warn;
  console.warn = () => { warned = true; };
  localStorage._d = {};
  localStorage.setItem(API.SAVE_KEY(), '{не json');
  const s = API.loadState();
  console.warn = origWarn;
  check('loadState: corrupt JSON → DEFAULT + warn, не crash', warned && JSON.stringify(s) === JSON.stringify(API.DEFAULT())); }

// loadState: partial shape (чужой save) → merge, не replace
{ localStorage._d = {};
  localStorage.setItem(API.SAVE_KEY(), JSON.stringify({ people: 55, tick: 99 }));
  const s = API.loadState();
  check('loadState: partial shape — merge (отсутствующие = DEFAULT)', s.people === 55 && s.tick === 99 && s.prestige === API.DEFAULT().prestige && s.priests === API.DEFAULT().priests); }

// save→load round-trip: idempotent (второй load = тот же state)
{ API.setState({ ...API.DEFAULT(), people: 123, science: 77, tick: 5 });
  API.saveState();
  const first = API.loadState();
  API.saveState();
  const second = API.loadState();
  check('save→load: round-trip idempotent', JSON.stringify(first) === JSON.stringify(second) && first.people === 123 && first.science === 77); }


// v12.12 (test-sanitize-unknown-keys): sanitizeState — прямые unit-тесты U1-U5
{ const d = API.DEFAULT();
  // U1: extra keys — whitelist (в save есть лишние → в result ровно ключи DEFAULT)
  const r1 = API.sanitize({ ...d, extraJunk: 42 });
  check('U1: sanitize — extra keys выбрасываются (whitelist)', r1.extraJunk === undefined && Object.keys(r1).length === Object.keys(d).length && JSON.stringify(Object.keys(r1)) === JSON.stringify(Object.keys(d))); }
{ // U2: missing keys → DEFAULT (не 0!)
  const r2 = API.sanitize({});
  check('U2: sanitize — пустой save → ровно DEFAULT', JSON.stringify(r2) === JSON.stringify(API.DEFAULT())); }
{ // U3: non-number → 0 (string/boolean/null/array)
  const r3 = API.sanitize({ people: '100', science: true, tick: null, priests: [5] });
  check('U3: sanitize — string/bool/null/array → 0', r3.people === 0 && r3.science === 0 && r3.tick === 0 && r3.priests === 0); }
{ // U4: finite number — нетронуто (100/3.14/0/negative)
  const r4 = API.sanitize({ people: 100, science: 3.14, tick: 0, priests: -1 });
  check('U4: sanitize — finite number нетронуты (100/3.14/0/-1)', r4.people === 100 && r4.science === 3.14 && r4.tick === 0 && r4.priests === -1); }
{ // U5: non-finite → 0 (Infinity/-Infinity/NaN)
  const r5 = API.sanitize({ people: Infinity, science: -Infinity, tick: NaN });
  check('U5: sanitize — Infinity/-Infinity/NaN → 0', r5.people === 0 && r5.science === 0 && r5.tick === 0); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');

// v11.76 (bug-save-nonfinite): Infinity/NaN в save → null после JSON → 0 после load
{ API.setState({ ...API.DEFAULT(), people: 100, science: Infinity, literacyCost: Infinity });
  API.saveState();
  const s = API.loadState();
  check('loadState: science=Infinity → 0 (не null)', s.science === 0 && typeof s.science === 'number');
  check('loadState: literacyCost=Infinity → 0 (не null)', s.literacyCost === 0 && typeof s.literacyCost === 'number');
  check('loadState: people=100 (finite) — нетронуто', s.people === 100); }
{ API.setState({ ...API.DEFAULT(), people: 100, science: NaN, tick: 5 });
  API.saveState();
  const s = API.loadState();
  check('loadState: science=NaN → 0 (не null)', s.science === 0 && typeof s.science === 'number');
  check('loadState: tick=5 (finite) — нетронуто', s.tick === 5); }
{ API.setState({ ...API.DEFAULT(), people: 100, science: 42, tick: 7 });
  API.saveState();
  const s = API.loadState();
  check('loadState: finite values — round-trip (42/7)', s.science === 42 && s.tick === 7); }

// v11.89 (bug-loadstate-unknown-keys): whitelist + type-safety
{ localStorage._d = {};
  localStorage.setItem(API.SAVE_KEY(), JSON.stringify({ people: 55, tick: 99, extraJunk: 42, __proto__: null }));
  const s = API.loadState();
  check('v11.89 loadState: unknown keys — выбрасываются (whitelist)', s.extraJunk === undefined && s.people === 55 && Object.keys(s).length === Object.keys(API.DEFAULT()).length); }
{ localStorage._d = {};
  localStorage.setItem(API.SAVE_KEY(), JSON.stringify({ people: "100", tick: 5 }));
  const s = API.loadState();
  check('v11.89 loadState: people="100" (string) → 0 (typeof !== number)', s.people === 0 && typeof s.people === 'number'); }
{ localStorage._d = {};
  localStorage.setItem(API.SAVE_KEY(), JSON.stringify({ people: true, priests: "5" }));
  const s = API.loadState();
  check('v11.89 loadState: people=true (boolean) → 0; priests="5" → 0', s.people === 0 && s.priests === 0); }
{ localStorage._d = {};
  localStorage.setItem(API.SAVE_KEY(), JSON.stringify({ people: null, science: null }));
  const s = API.loadState();
  check('v11.89 loadState: null-значения → 0 (v11.76-поведение)', s.people === 0 && s.science === 0); }

// v12.5 (test-snapshot-fields L1-L3): snapshot/lastTick — поля и idempotency
{
  const f = { produced: 50, consumption: 40, netSurplus: 10, cap: 120, eff: 1 };
  API.setState({ ...API.DEFAULT(), science: 7, people: 42, tick: 9 });
  const snap = API.snapshot(f);
  // L1: все 6 полей из state+food
  check('L1: snapshot — 6 полей (sci=7 p=42 net=10 prod=50 cons=40 tick=9)',
        snap.science === 7 && snap.people === 42 && snap.net === 10 &&
        snap.produced === 50 && snap.consumption === 40 && snap.tick === 9);
  // L2: idempotent — два вызова при неизменном state → равные объекты
  const s2 = API.snapshot(f);
  check('L2: snapshot idempotent (два вызова → равные)',
        JSON.stringify(s2) === JSON.stringify(snap));
  // L3: tick-инкремент — snapshot ДО/ПОСЛЕ tick+=1 → tick различается на 1
  API.setState({ ...API.state(), tick: 10 });
  const s3 = API.snapshot(f);
  check('L3: tick 9→10 → snapshot.tick 9→10 (дельта 1)', snap.tick === 9 && s3.tick === 10);
}

// v12.13 (refactor-save-key-version): SAVE_KEY вычисляется из CONFIG.VERSION (мажор) — единая точка
{ check('SAVE_KEY: из VERSION (v12.8 → society_save_v12)', API.SAVE_KEY() === 'society_save_v12');
  check('SAVE_KEY: формат society_save_v<major>', /^society_save_v\d+$/.test(API.SAVE_KEY())); }
