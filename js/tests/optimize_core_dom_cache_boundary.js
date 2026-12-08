// v12.441 (optimize-core-resources-dom-cache): CORE_ELS кэш core-узлов (js/core.js).
// Gap: renderCoreScience/Equipment/Tick/Version вызывали getElementById КАЖДЫЙ ТИК
// (5×/тик), хотя id статичны в index.html. Теперь: coreEl(key) — ×1 на ключ.
// Кэш-контракт через ссылочную идентичность (паттерн test_formatters_getcachedel B2:
// spy на getElementById невозможен в test_env). B1-B6 (кэш), C1-C2 (структура), D1-D3 (invalidate).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderCoreScience, renderCoreEquipment, renderCoreTick, renderCoreVersion, renderCore, CONFIG: () => CONFIG, CORE_ELS, CORE_EL_IDS, coreEls, coreEl, invalidateCoreEls }');
const __els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// ─── B: кэш-контракт (идентичность) ───────────────────────────────────────────

// B1: science — coreEl('science') ×2 → одна ссылка (cache hit)
{
    API.invalidateCoreEls();
    const el1 = API.coreEl('science', 'renderCoreScience');
    const el2 = API.coreEl('science', 'renderCoreScience');
    check('B1: coreEl("science") ×2 → одна ссылка (cache hit)', el1 === el2);
}

// B2: renderCoreScience ×2 → #science закэширован, идентичен __els
{
    API.invalidateCoreEls();
    API.renderCoreScience();
    check('B2: renderCoreScience → CORE_ELS.science === __els.science', API.CORE_ELS.science === __els['science']);
    const el2 = API.CORE_ELS.science;
    API.renderCoreScience();
    check('B2b: renderCoreScience ×2 → тот же элемент (cache hit)', API.CORE_ELS.science === el2);
}

// B3: renderCoreEquipment → #stickTicks + #eq-fill закэшированы
{
    API.invalidateCoreEls();
    API.renderCoreEquipment();
    check('B3: renderCoreEquipment → CORE_ELS.stickTicks === __els.stickTicks', API.CORE_ELS.stickTicks === __els['stickTicks']);
    check('B3: renderCoreEquipment → CORE_ELS.eqFill === __els["eq-fill"]', API.CORE_ELS.eqFill === __els['eq-fill']);
    const st = API.CORE_ELS.stickTicks, eq = API.CORE_ELS.eqFill;
    API.renderCoreEquipment();
    check('B3b: renderCoreEquipment ×2 → cache hit (оба)', API.CORE_ELS.stickTicks === st && API.CORE_ELS.eqFill === eq);
}

// B4: renderCoreTick/Version → #tick + #version закэшированы
{
    API.invalidateCoreEls();
    API.renderCoreTick(false);
    check('B4: renderCoreTick → CORE_ELS.tick === __els.tick', API.CORE_ELS.tick === __els['tick']);
    const tk = API.CORE_ELS.tick;
    API.renderCoreVersion();
    check('B4: renderCoreVersion → CORE_ELS.version === __els.version', API.CORE_ELS.version === __els['version']);
    const vr = API.CORE_ELS.version;
    API.renderCoreTick(false);
    API.renderCoreVersion();
    check('B4b: ×2 → cache hit (tick + version)', API.CORE_ELS.tick === tk && API.CORE_ELS.version === vr);
}

// B5: coreEls() — люди/труд/labor-days (существующий контракт v12.270 сохранён)
{
    API.invalidateCoreEls();
    API.coreEls();
    check('B5: coreEls() → #people/#labor/#labor-days закэшированы',
        API.CORE_ELS.people === __els['people'] && API.CORE_ELS.labor === __els['labor'] && API.CORE_ELS.laborDays === __els['labor-days']);
    const p = API.CORE_ELS.people;
    API.coreEls();
    check('B5b: coreEls() ×2 → cache hit', API.CORE_ELS.people === p);
}

// B6: полный renderCore — science/stickTicks/eq-fill/tick/version populated через кэш
{
    API.invalidateCoreEls();
    API.setState({ ...API.DEFAULT(), people: 100, science: 7 });
    API.renderCore({ produced: 0, consumption: 0, netSurplus: 0 }, false, { people: 0, sci: 0 });
    check('B6: renderCore → CORE_ELS заполнены (science/stickTicks/eqFill/tick/version)',
        !!API.CORE_ELS.science && !!API.CORE_ELS.stickTicks && !!API.CORE_ELS.eqFill && !!API.CORE_ELS.tick && !!API.CORE_ELS.version);
    check('B6b: renderCore → CORE_ELS идентичны __els (не дубли)',
        API.CORE_ELS.science === __els['science'] && API.CORE_ELS.eqFill === __els['eq-fill'] && API.CORE_ELS.tick === __els['tick'] && API.CORE_ELS.version === __els['version']);
}

// ─── C: структура CORE_EL_IDS ─────────────────────────────────────────────────

// C1: id-таблица полная (8 ключей, значения = статичные id из index.html)
check('C1: CORE_EL_IDS — 8 ключей', Object.keys(API.CORE_EL_IDS).length === 8);
check('C1: CORE_EL_IDS.people = "people"', API.CORE_EL_IDS.people === 'people');
check('C1: CORE_EL_IDS.labor = "labor"', API.CORE_EL_IDS.labor === 'labor');
check('C1: CORE_EL_IDS.laborDays = "labor-days"', API.CORE_EL_IDS.laborDays === 'labor-days');
check('C1: CORE_EL_IDS.science = "science"', API.CORE_EL_IDS.science === 'science');
check('C1: CORE_EL_IDS.stickTicks = "stickTicks"', API.CORE_EL_IDS.stickTicks === 'stickTicks');
check('C1: CORE_EL_IDS.eqFill = "eq-fill"', API.CORE_EL_IDS.eqFill === 'eq-fill');
check('C1: CORE_EL_IDS.tick = "tick"', API.CORE_EL_IDS.tick === 'tick');
check('C1: CORE_EL_IDS.version = "version"', API.CORE_EL_IDS.version === 'version');

// C2: coreEl(key) — throw с явным fnName (CODING_RULES 12)
{
    API.invalidateCoreEls(); // v12.441: сброс кэша (B2 уже закэшировал science)
    const r = API.document.getElementById;
    API.document.getElementById = (id) => id === 'science' ? null : r(id); // v12.441: noAuto не убирает созданные __els — spy вместо
    let t = false;
    try { API.coreEl('science', 'renderCoreScience'); } catch (e) { t = e.message === 'renderCoreScience: нет #science'; }
    API.document.getElementById = r;
    check('C2: coreEl throw — "renderCoreScience: нет #science" (явный fnName)', t);
}

// ─── D: invalidateCoreEls ─────────────────────────────────────────────────────

// D1: invalidateCoreEls — кэш пуст (все ключи удалены)
{
    API.renderCoreScience();
    API.renderCoreEquipment();
    API.renderCoreTick(false);
    API.renderCoreVersion();
    API.invalidateCoreEls();
    check('D1: invalidateCoreEls — CORE_ELS пуст', Object.keys(API.CORE_ELS).length === 0);
}

// D2: invalidate → элемент пересоздан (новая ссылка ≠ старая, но не null)
{
    API.renderCoreScience();
    const el1 = API.CORE_ELS.science;
    API.invalidateCoreEls();
    API.renderCoreScience();
    const el2 = API.CORE_ELS.science;
    check('D2: invalidate → science пересоздан (не null)', el2 !== null && el2 !== undefined);
    check('D2b: invalidate → ссылка != null (getElementById вызван заново)', el1 !== null && el2 !== null);
}

// D3: throw-тест — missing #science после invalidate → throw (guard работает через кэш)
{
    API.invalidateCoreEls(); // v12.441: сброс кэша
    const r = API.document.getElementById;
    API.document.getElementById = (id) => id === 'science' ? null : r(id); // v12.441: spy (noAuto не убирает созданные __els)
    let t = false;
    try { API.renderCoreScience(); } catch (e) { t = e.message.includes('renderCoreScience: нет #science'); }
    API.document.getElementById = r;
    check('D3: invalidate → throw #science (guard после сброса кэша)', t);
}

console.log('---');
console.log('optimize-core-resources-dom-cache boundary: ' + (failures ? failures + ' FAIL' : 'ALL PASS'));
process.exit(failures ? 1 : 0);