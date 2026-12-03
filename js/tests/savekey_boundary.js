// v12.156 (test-savekey-boundary): CONFIG.SAVE_KEY — dedicated unit coverage (было 0).
// SAVE_KEY (config.js v12.13): 'society_save_v' + major(CONFIG.VERSION) — единая точка
// ключа localStorage (loadState/saveState, state.js). Контракт: major = /^v(\d+)/ —
// patch-минор версии НЕ влияет (v12.1 и v12.99 → один и тот же save), при v13 — свежий.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ SAVE_KEY: () => CONFIG.SAVE_KEY(), VERSION: () => CONFIG.VERSION, state: () => state, saveState, localStorage }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// K1: SAVE_KEY() = 'society_save_v' + major(VERSION)
{
    const key = API.SAVE_KEY();
    const major = API.VERSION().match(/^v(\d+)/)[1];
    check('K1: SAVE_KEY() = society_save_v' + major, key === 'society_save_v' + major);
}

// K2: major из regex /^v(\d+)/ — patch НЕ влияет (v12.155 → v12, не v12.155)
{
    const key = API.SAVE_KEY();
    check('K2a: ключ без patch-минора (нет "12.155" в ключе)', !key.includes('12.155') && !key.includes('.'));
    check('K2b: major = 12 (число, не строка версии)', key.endsWith('_v12'));
}

// K3: idempotent — 2 вызова → одна строка (pure fn, state не мутирует)
{
    check('K3: SAVE_KEY() idempotent', API.SAVE_KEY() === API.SAVE_KEY());
}

// K4: ключ = тот, что реально пишет saveState (round-trip через localStorage)
{
    API.saveState();
    check('K4: saveState пишет в SAVE_KEY()', API.localStorage.getItem(API.SAVE_KEY()) !== null);
    const parsed = JSON.parse(API.localStorage.getItem(API.SAVE_KEY()));
    check('K4b: сохранённый state читаем (people = state.people)', parsed.people === API.state().people);
}

// K5: формат — строка, префикс society_save_v, мажор = число
{
    const key = API.SAVE_KEY();
    const m = key.match(/^society_save_v(\d+)$/);
    check('K5a: формат society_save_v<number>', !!m);
    check('K5b: мажор = 12', m && m[1] === '12');
}

console.log('---');
console.log('savekey_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
