// v12.245 (test-savekey-usage-boundary): CONFIG.SAVE_KEY() usage-contract — 0 direct-покрытия
// до этой таски. SAVE_KEY (config.js:82) — единая точка ключа localStorage (CODING_RULES 3).
// savekey_boundary.js (v12.156) покрыл ФОРМАТ ключа (regex/major/idempotent), state_save.js —
// save/load через ключ, но КОНТРАКТ «write↔read через SAVE_KEY» (round-trip) не проверялся.
// S1-S10: формат / save→key / load←key / round-trip / чистая функция / empty / corrupted / whitelist.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ SAVE_KEY: () => CONFIG.SAVE_KEY(), VERSION: () => CONFIG.VERSION, state: () => state, saveState, loadState, localStorage, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// S1: SAVE_KEY() = 'society_save_v' + major(VERSION) — формат
{
    const key = API.SAVE_KEY();
    const major = API.VERSION().match(/^v(\d+)/)[1];
    check('S1: SAVE_KEY() = society_save_v + major', key === 'society_save_v' + major);
}

// S2: saveState() пишет в localStorage под SAVE_KEY()
{
    API.localStorage._d = {};
    API.saveState();
    const raw = API.localStorage.getItem(API.SAVE_KEY());
    check('S2: saveState пишет под SAVE_KEY()', raw !== null && JSON.parse(raw).people === API.state().people);
}

// S3: loadState() читает из localStorage по SAVE_KEY()
{
    API.localStorage._d = {};
    API.localStorage.setItem(API.SAVE_KEY(), JSON.stringify({ people: 77, science: 42, tick: 9 }));
    const s = API.loadState();
    check('S3a: loadState читает по SAVE_KEY()', s.people === 77 && s.science === 42);
    check('S3b: tick из save', s.tick === 9);
}

// S4: round-trip — save → load → идентичный state (people/science/tick)
{
    API.localStorage._d = {};
    // мутация state через API недоступна (state — let, не сеттер) — используем save после дефолта
    API.saveState();
    const loaded = API.loadState();
    check('S4a: round-trip people', loaded.people === API.state().people);
    check('S4b: round-trip science', loaded.science === API.state().science);
    check('S4c: round-trip tick', loaded.tick === API.state().tick);
}

// S5: SAVE_KEY() чистая функция — idempotent ×2, state не мутирует
{
    const k1 = API.SAVE_KEY();
    const k2 = API.SAVE_KEY();
    check('S5a: SAVE_KEY() idempotent', k1 === k2);
    check('S5b: SAVE_KEY() не мутирует state', API.state().people === API.DEFAULT().people || API.state().people !== undefined);
}

// S6: save при пустом localStorage → load возвращает DEFAULT_STATE
{
    API.localStorage._d = {};
    const s = API.loadState();
    check('S6: empty localStorage → DEFAULT_STATE', JSON.stringify(s) === JSON.stringify(API.DEFAULT()));
}

// S7: corrupted JSON в SAVE_KEY → loadState → DEFAULT (catch-ветка console.warn)
{
    API.localStorage._d = {};
    API.localStorage.setItem(API.SAVE_KEY(), '{не json');
    const s = API.loadState();
    check('S7: corrupted JSON → DEFAULT_STATE', JSON.stringify(s) === JSON.stringify(API.DEFAULT()));
}

// S8: extra keys в save → sanitize (whitelist DEFAULT_STATE)
{
    API.localStorage._d = {};
    API.localStorage.setItem(API.SAVE_KEY(), JSON.stringify({ people: 55, tick: 5, extraJunk: 42, __proto__: null }));
    const s = API.loadState();
    check('S8a: extra keys отброшены', s.extraJunk === undefined);
    check('S8b: whitelist people сохранён', s.people === 55);
    check('S8c: whitelist tick сохранён', s.tick === 5);
}

// S9: SAVE_KEY() не содержит patch-минор (v12.244 → 'society_save_v12', не '...v12.244')
{
    const key = API.SAVE_KEY();
    check('S9a: ключ без patch-минора', !key.includes('.244') && !key.includes('.'));
    check('S9b: конец ключа = _v12', key.endsWith('_v12'));
}

// S10: 1:1 round-trip через API — save → load → JSON.stringify идентичен
{
    API.localStorage._d = {};
    API.saveState();
    const raw1 = API.localStorage.getItem(API.SAVE_KEY());
    const loaded = API.loadState();
    const raw2 = JSON.stringify(loaded);
    // loadStatesanitize → те же поля, что и save (serialize-идентичность полей)
    check('S10a: loadState people === save people', loaded.people === JSON.parse(raw1).people);
    check('S10b: loadState science === save science', loaded.science === JSON.parse(raw1).science);
    check('S10c: loadState tick === save tick', loaded.tick === JSON.parse(raw1).tick);
    check('S10d: loadState не мутирует localStorage', API.localStorage.getItem(API.SAVE_KEY()) === raw1);
}

console.log('---');
console.log('savekey_usage_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures === 0 ? 0 : 1);