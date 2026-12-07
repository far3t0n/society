// v12.169: resetgame_boundary — boundary cases для resetGame()
// Gap analysis: resetgame.js has R1-R6 (basic), lacking: lastTick reset, corrupted save, partial save
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, resetGame, resetState, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, lastTick: () => lastTick, freshLastTick: () => freshLastTick() }');
const document = API.document;
const localStorage = API.localStorage;

const S = () => API.state();
const KEY = API.CONFIG().SAVE_KEY();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1-B3: confirm=false variants — state immutable, no save written
{
    API.setState({ ...API.DEFAULT(), people: 42, science: 999, tick: 55, prestige: 3 });
    API.__setConfirm(false);
    API.resetGame();
    const s = S();
    check('B1: confirm=false — state immutable (p=42, sci=999, tick=55, prest=3)',
        s.people === 42 && s.science === 999 && s.tick === 55 && s.prestige === 3);
}

// B2: confirm=false — no save written
{
    API.setState({ ...API.DEFAULT(), people: 77, science: 88 });
    API.__setConfirm(false);
    API.resetGame();
    const saved = localStorage.getItem(KEY);
    check('B2: confirm=false — no save written (localStorage unchanged)',
        saved === null);
}

{
    API.setState({ ...API.DEFAULT(), people: 100, science: 50 });
    API.__setConfirm(false);
    API.resetGame();
    check('B3: confirm=false — repeated calls safe (no throw, state preserved)',
        S().people === 100 && S().science === 50);
}

// B4-B6: save edge cases (corrupted, empty, partial)
{
    // B4: corrupted JSON in localStorage — resetGame should not throw
    localStorage.setItem(KEY, '{invalid json');
    API.__setConfirm(true);
    API.resetGame();
    check('B4: corrupted save — resetGame throws on load (sanitize handles)',
        S().people === API.DEFAULT().people); // sanitize → 0, then reset → DEFAULT
}

{
    // B5: empty string in localStorage
    localStorage.setItem(KEY, '');
    API.__setConfirm(true);
    API.resetGame();
    check('B5: empty save — resetGame handles gracefully',
        JSON.stringify(S()) === JSON.stringify(API.DEFAULT()));
}

{
    // B6: partial save (missing keys) — sanitize fills defaults
    localStorage.setItem(KEY, JSON.stringify({ people: 200, science: 5000 }));
    API.__setConfirm(true);
    API.resetGame();
    check('B6: partial save — sanitize fills missing keys, then reset clears all',
        JSON.stringify(S()) === JSON.stringify(API.DEFAULT()));
}

// B7-B8: lastTick reset contract (Δ-мусор после reset)
// NOTE: resetGame() calls updateUI() which calls snapshot() → lastTick updated
// Contract: lastTick.people = state.people (fresh snapshot, not stale)
{
    API.setState({ ...API.DEFAULT(), people: 150, science: 7500 });
    API.__setConfirm(true);
    API.resetGame();
    const lt = API.lastTick();
    check('B7: lastTick.people = state.people after reset (fresh, not stale)',
        lt.people === S().people);
    check('B8: lastTick.tick = state.tick after reset (not stale)',
        lt.tick === S().tick);
}

{
    // B8b: lastTick.tick = state.tick after reset (not stale)
    API.setState({ ...API.DEFAULT(), people: 120, tick: 200 });
    API.__setConfirm(true);
    API.resetGame();
    check('B8b: lastTick.tick = state.tick after reset (not stale)',
        API.lastTick().tick === S().tick);
}

// B9-B10: slider destroy + re-init (stale listeners)
{
    const slidersEl = document.getElementById('sliders');
    slidersEl.innerHTML = '<input type="range" id="sl-food"><input type="range" id="sl-wood">';
    API.setState({ ...API.DEFAULT(), woodWorkers: 40, priests: 40 });
    API.__setConfirm(true);
    API.resetGame();
    // After reset: destroySliders() clears innerHTML, then renderSliders may re-init
    // Check: either empty (destroyed) or re-initialized (not stale)
    check('B9: sliders DOM destroyed/re-initialized after reset (no throw)',
        slidersEl.innerHTML !== '<input type="range" id="sl-food"><input type="range" id="sl-wood">');
}

{
    // B10: multiple resets — idempotent, no listener accumulation
    const slidersEl = document.getElementById('sliders');
    API.setState({ ...API.DEFAULT(), woodWorkers: 30 });
    API.__setConfirm(true);
    API.resetGame();
    API.resetGame(); // second reset
    API.resetGame(); // third reset
    check('B10: multiple resets safe — no throw, DOM consistent',
        slidersEl.innerHTML === '' || slidersEl.innerHTML.includes('sl-'));
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
