// test-resetstate-lasttick-boundary: resetState() → lastTick сброс (контракт v12.72 bug-lasttick-reset).
// Gap: resetLastTick ПРЯМО покрыт (freshlasttick_boundary F5-F6), resetState state-поля (reset_state.js T1-T4),
// но 0 проверок что resetState СБРАСЫВАЕТ lastTick (иначе Δ-мусор: state.NEW - lastTick.OLD).
// R1-R8: reset(false/true) → lastTick fresh, noTick-граница, не-stale, независимость от log, ×2 идемпотент, purity, структура.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, resetState, lastTick: () => lastTick, freshLastTick, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, log: () => log, setLog: l => { log = l; }, EPS: () => CONFIG.UI.EPSILON }');
const D = API.DEFAULT();
const C = API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// R1: resetState(false) после мутации → lastTick = состояние нового state (tick=0, people=DEFAULT)
{
    API.setState({ ...D, tick: 42, people: 250, science: 99, woodWorkers: 10, priests: 5 });
    API.resetState(false);
    const lt = API.lastTick();
    check('R1a: resetState(false) → lastTick.tick === state.tick (0)', lt.tick === API.state().tick);
    check('R1b: resetState(false) → lastTick.people === state.people (DEFAULT)', lt.people === API.state().people && lt.people === D.people);
    check('R1c: resetState(false) → lastTick.science=0 (не 99)', lt.science === 0);
}

// R2: resetState(true) → lastTick сброшен так же (prestige сохранён, но lastTick fresh)
{
    API.setState({ ...D, prestige: 7, tick: 100, people: 300, science: 50 });
    API.resetState(true);
    const lt = API.lastTick();
    check('R2a: resetState(true) → prestige=7 сохранён', API.state().prestige === 7);
    check('R2b: resetState(true) → lastTick.tick === 0', lt.tick === 0);
    check('R2c: resetState(true) → lastTick.people === DEFAULT', lt.people === D.people);
    check('R2d: resetState(true) → lastTick.net=0', lt.net === 0);
}

// R3: lastTick НЕ stale — после reset people !== старый (Δ-мусор не живёт)
{
    API.setState({ ...D, tick: 50, people: 999 });
    API.resetState(false);
    const lt = API.lastTick();
    check('R3: resetState → lastTick.people !== 999 (не stale)', lt.people !== 999);
}

// R4: noTick-граница: state.tick === lastTick.tick → updateUI noTick=true
{
    API.setState({ ...D, tick: 77 });
    API.resetState(false);
    check('R4: state.tick === lastTick.tick (noTick=true)', API.state().tick === API.lastTick().tick);
}

// R5: log=[a,b,c] → resetState сбрасывает log И lastTick независимо
{
    API.setState({ ...D, tick: 10 });
    API.setLog(['a', 'b', 'c']);
    API.resetState(false);
    check('R5a: resetState → log=[]', API.log().length === 0);
    check('R5b: resetState → lastTick fresh (tick=0)', API.lastTick().tick === 0);
}

// R6: ×2 resetState подряд → lastTick идентичен (идемпотент)
{
    API.setState({ ...D, tick: 20 });
    API.resetState(false);
    const lt1 = JSON.stringify(API.lastTick());
    API.setState({ ...D, tick: 30 });
    API.resetState(false);
    const lt2 = JSON.stringify(API.lastTick());
    check('R6: ×2 resetState → lastTick идентичен', lt1 === lt2);
}

// R7: purity — resetState НЕ мутирует CONFIG
{
    const cfgBefore = JSON.stringify(C);
    API.setState({ ...D });
    API.resetState(false);
    check('R7: resetState → CONFIG не мутирован', JSON.stringify(C) === cfgBefore);
}

// R8: структура lastTick после reset = freshLastTick() 1:1 (6 ключей, порядок)
{
    API.setState({ ...D, tick: 5, people: 200 });
    API.resetState(false);
    const fresh = API.freshLastTick();
    const lt = API.lastTick();
    check('R8a: lastTick ключи === freshLastTick ключи (порядок)', Object.keys(lt).join(',') === Object.keys(fresh).join(','));
    check('R8b: lastTick значения === freshLastTick значения', JSON.stringify(lt) === JSON.stringify(fresh));
}

if (failures > 0) {
    console.error(failures + ' FAIL');
    process.exit(1);
}
console.log('ALL PASS');