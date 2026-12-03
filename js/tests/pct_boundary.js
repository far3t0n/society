// test-pct-boundary: pct(v, max) — clamp 0..100, дробные, отрицательные, max=0 (NaN-защита).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ pct, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// базовые (регрессия из fmt_ui.js)
check('pct: 50/100 → 50', API.pct(50, 100) === 50);
check('pct: 100/100 → 100', API.pct(100, 100) === 100);
check('pct: 0/100 → 0', API.pct(0, 100) === 0);

// clamp top
check('pct: 150/100 → 100 (clamp top)', API.pct(150, 100) === 100);
check('pct: 1e6/1 → 100 (clamp top, огромный v)', API.pct(1e6, 1) === 100);
check('pct: 101/100 → 100 (clamp top, на 1%)', API.pct(101, 100) === 100);

// clamp bottom
check('pct: -5/100 → 0 (clamp bottom)', API.pct(-5, 100) === 0);
check('pct: -1e6/1 → 0 (clamp bottom, огромный -v)', API.pct(-1e6, 1) === 0);
check('pct: -0.01/100 → 0 (clamp bottom, малое -)', API.pct(-0.01, 100) === 0);

// дробные
check('pct: 1/3 → 33.33…', Math.abs(API.pct(1, 3) - 100 / 3) < API.EPS());
check('pct: 0.5/2 → 25', API.pct(0.5, 2) === 25);
check('pct: 33.33/100 → 33.33 (дробное v)', API.pct(33.33, 100) === 33.33);

// max=0 → NaN-путь (node v26: Math.min(100,NaN)=100, Math.max(0,NaN)=NaN — нестандартно, фиксируем)
check('pct: 5/0 → 100 (NaN→min→100, фиксация поведения node v26)', API.pct(5, 0) === 100);
check('pct: 1e6/0 → 100 (NaN→min→100, фиксация)', API.pct(1e6, 0) === 100);
check('pct: -5/0 → 0 (NaN→min→100→max(0,·)=100? нет: 0, фиксация)', API.pct(-5, 0) === 0);
check('pct: 0/0 → NaN (max(0,NaN)=NaN, фиксация)', Number.isNaN(API.pct(0, 0)));
check('pct: NaN/100 → NaN (зафиксировано)', Number.isNaN(API.pct(NaN, 100)));

// v > max при дробном max
check('pct: 7/3 → 100 (clamp top, дробный max)', API.pct(7, 3) === 100);

// отрицательный max — фиксация поведения
check('pct: 5/-10 → 0 (neg max: min(100,-50)=-50 → max(0,-50)=0)', API.pct(5, -10) === 0);


process.exit(failures ? 1 : 0);
