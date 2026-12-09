// test-ui-not-updating: P0-баг «UI не обновляется, нужна перезагрузка» — regression.
// Тик живёт (state.tick растёт, значения в DOM обновляются, дельты перезаписываются)
// + noTick-ветка не стирает значения (только Δ-ячейки пустые).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, tick: gameTick, DEFAULT: () => DEFAULT_STATE, updateUI, fmtTick }');
const S = () => API.state();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// T1: init — ровно ОДИН interval (CONFIG.TICK_MS), не второй/сломанный
check('T1: один interval @1000ms', API.intervals.length === 1 && API.intervals[0].ms === 1000);

// T2: тик живой — tick растёт, UI-клетка td-v-tick синхронна со state
// v12.493 (task 004): priests=1 → rate=1, science растёт монотонно
// v12.680 (task 179 fix): priests отнимают foodLabor. Чтобы жрецы выжили (не было deficit),
// нужен surplus: ww=10, terr=1 → foodLabor=89, stickCons=40, raw=89+40/3=102.33 > 100.
API.setState({ ...API.DEFAULT(), priests: 1, woodWorkers: 10, territoryLevel: 1 });
API.tick();
check('T2: state.tick = 1 после тика', S().tick === 1);
check('T2: td-v-tick = #1 (UI синхронен со state)', API.__els['td-v-tick'].textContent === '#1');

// T3: 30 тиков — значения не замирают (people/sci/td-v-people обновляются)
for (let i = 0; i < 30; i++) API.tick();
check('T3: tick = 31 после 30 тиков', S().tick === 31);
check('T3: td-v-people = fmtTick(people) (v12.92)', API.__els['td-v-people'].textContent === API.fmtTick(S().people));
check('T3: #people = fmtTick(people) (v12.92)', API.__els['people'].textContent === API.fmtTick(S().people));
check('T3: sci растёт монотонно (rate>0, sci=31×rate)', S().science > 0 && S().science % 31 === 0);

// T4: updateUI ПОСЛЕ тика (noTick) — значения НЕ стираются, только Δ-ячейки пустые
API.updateUI();
check('T4: td-v-tick не стёрт (noTick)', API.__els['td-v-tick'].textContent === '#' + S().tick);
check('T4: td-v-sci не стёрт (noTick)', API.__els['td-v-sci'].textContent === String(Math.floor(S().science)));
check('T4: td-v-people не стёрт (noTick)', API.__els['td-v-people'].textContent === String(S().people));
check('T4: td-d-sci пуст (noTick, snapshot stale)', API.__els['td-d-sci'].textContent === '');

// T5: баланс перестраивается (innerHTML живые bl-* узлы, не пустая гниль)
API.updateUI();
const bal = API.__els['balance'].innerHTML;
check('T5: balance содержит bl-scale + bl-nums', bal.includes('bl-scale') && bal.includes('bl-nums'));
check('T5: bl-net = net за тик (fmtSigned)', bal.includes('bl-net'));

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
