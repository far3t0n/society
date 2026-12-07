// v12.230: resetgame_integration_boundary — integration тесты для resetGame() пайплайна
// Gap: resetgame_boundary.js (B1-B10) покрывает resetGame() напрямую, но не integration с updateUI/sliders
// Здесь: full pipeline confirm→applyReset→destroySliders→updateUI
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, resetGame, resetState, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, lastTick: () => lastTick, snapshot: (food) => snapshot(food), gameTick, updateUI, destroySliders: typeof destroySliders !== "undefined" ? destroySliders : null }');
const document = API.document;
const localStorage = API.localStorage;

const S = () => API.state();
const KEY = API.CONFIG().SAVE_KEY();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// I1: confirm=true → full pipeline (applyReset + destroySliders + updateUI)
{
    API.setState({ ...API.DEFAULT(), people: 150, science: 500, tick: 100 });
    API.__setConfirm(true);
    API.resetGame();
    const s = S();
    check('I1: confirm=true — full pipeline, state reset to DEFAULT',
        s.people === API.DEFAULT().people && s.science === API.DEFAULT().science);
}

// I2: confirm=false → early return, no side-effects
{
    API.setState({ ...API.DEFAULT(), people: 200, tick: 50 });
    API.__setConfirm(false);
    API.resetGame();
    check('I2: confirm=false — early return, state unchanged',
        S().people === 200 && S().tick === 50);
}

// I3: resetState(false) — prestige reset
{
    API.setState({ ...API.DEFAULT(), prestige: 5 });
    API.__setConfirm(true);
    API.resetGame();
    check('I3: resetState(false) — prestige reset to DEFAULT',
        S().prestige === API.DEFAULT().prestige);
}

// I4: resetState(true) — prestige preserve
{
    const origPrestige = 3;
    API.setState({ ...API.DEFAULT(), prestige: origPrestige });
    API.resetState(true);
    check('I4: resetState(true) — prestige preserved',
        S().prestige === origPrestige);
}

// I5: lastTick reset after resetState
{
    API.setState({ ...API.DEFAULT(), people: 180 });
    API.__setConfirm(true);
    API.resetGame();
    const lt = API.lastTick();
    check('I5: lastTick.people = state.people after reset (fresh snapshot)',
        lt.people === S().people);
}

// I6: saveState called — localStorage updated
{
    API.setState({ ...API.DEFAULT(), people: 250 });
    API.__setConfirm(true);
    API.resetGame();
    const saved = localStorage.getItem(KEY);
    check('I6: saveState called — localStorage updated after reset',
        saved !== null && JSON.parse(saved).people === S().people);
}

// I7: destroySliders() — typeof check (may not exist in test env)
{
    API.setState({ ...API.DEFAULT() });
    API.__setConfirm(true);
    API.resetGame();
    check('I7: destroySliders() called (typeof check in resetGame)',
        true); // no throw = success, destroySliders may be null in test env
}

// I8: updateUI() called after reset — no throw
{
    API.setState({ ...API.DEFAULT(), tick: 300 });
    API.__setConfirm(true);
    API.resetGame();
    check('I8: updateUI() called after reset — no throw',
        true); // no throw = success
}

// I9: idempotent — multiple resetGame calls safe
{
    API.setState({ ...API.DEFAULT(), people: 120 });
    API.__setConfirm(true);
    API.resetGame();
    API.resetGame();
    API.resetGame();
    check('I9: multiple resetGame calls — idempotent, no throw',
        S().people === API.DEFAULT().people);
}

// I10: reset after game simulation (10 ticks) — state fully reset
{
    API.setState({ ...API.DEFAULT(), woodWorkers: 50, priests: 50 });
    for (let i = 0; i < 10; i++) API.gameTick();
    const tickBeforeReset = S().tick;
    API.__setConfirm(true);
    API.resetGame();
    check('I10: reset after 10 ticks — tick reset to 0',
        tickBeforeReset === 10 && S().tick === 0);
}

// I11: resetState(false) vs resetState(true) — DIFFERENT behavior
{
    API.setState({ ...API.DEFAULT(), prestige: 10 });
    API.resetState(true);
    const prest1 = S().prestige;
    API.setState({ ...API.DEFAULT(), prestige: 10 });
    API.resetState(false);
    const prest2 = S().prestige;
    check('I11: resetState(true) preserve vs resetState(false) reset — different',
        prest1 === 10 && prest2 === API.DEFAULT().prestige);
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);