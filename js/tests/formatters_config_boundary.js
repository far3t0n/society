// test-formatters-config-driven-boundary: форматтеры читают CONFIG.UI, не хардкодят
// Gap: fmt_ui/formatters_edge/negative/signed покрывают значения, но НЕ проверяют,
// что DECIMALS_TICK/MULT/NET и EPSILON реально читаются из CONFIG (моки).
// G1-G3: DECIMALS_* меняются → вывод меняется. G4-G5: EPSILON меняет fmtTick-ветку.
// G6: fmtSigned/fmtFloor/pct не зависят от DECIMALS_* (делегирование/нет порогов).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor, pct, cfg: CONFIG }');
const UI = API.cfg.UI;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// G1: DECIMALS_TICK — fmtTick(1.23456) при 2/4/6
const oldTick = UI.DECIMALS_TICK;
check('G1: DEF DECIMALS_TICK=2 → fmtTick(1.23456)="1.23"', UI.DECIMALS_TICK === 2 && API.fmtTick(1.23456) === '1.23');
UI.DECIMALS_TICK = 4;
check('G1: TICK=4 → fmtTick(1.23456)="1.2346"', API.fmtTick(1.23456) === '1.2346');
UI.DECIMALS_TICK = 6;
check('G1: TICK=6 → fmtTick(1.23456)="1.234560"', API.fmtTick(1.23456) === '1.234560');
UI.DECIMALS_TICK = 0;
check('G1: TICK=0 → fmtTick(1.23456)="1" (toFixed(0))', API.fmtTick(1.23456) === '1');
UI.DECIMALS_TICK = oldTick;
check('G1: restore TICK=2 → "1.23"', API.fmtTick(1.23456) === '1.23');

// G2: DECIMALS_MULT — fmtMult(1.23456) при 2/3/5
const oldMult = UI.DECIMALS_MULT;
check('G2: DEF MULT=2 → fmtMult(1.23456)="1.23"', UI.DECIMALS_MULT === 2 && API.fmtMult(1.23456) === '1.23');
UI.DECIMALS_MULT = 3;
check('G2: MULT=3 → fmtMult(1.23456)="1.235"', API.fmtMult(1.23456) === '1.235');
UI.DECIMALS_MULT = 5;
check('G2: MULT=5 → fmtMult(1.23456)="1.23456"', API.fmtMult(1.23456) === '1.23456');
UI.DECIMALS_MULT = oldMult;
check('G2: restore MULT=2 → "1.23"', API.fmtMult(1.23456) === '1.23');

// G3: DECIMALS_NET — fmtNet(1.23456) при 1/2/4
const oldNet = UI.DECIMALS_NET;
check('G3: DEF NET=1 → fmtNet(1.23456)="1.2"', UI.DECIMALS_NET === 1 && API.fmtNet(1.23456) === '1.2');
UI.DECIMALS_NET = 2;
check('G3: NET=2 → fmtNet(1.23456)="1.23"', API.fmtNet(1.23456) === '1.23');
UI.DECIMALS_NET = 4;
check('G3: NET=4 → fmtNet(1.23456)="1.2346"', API.fmtNet(1.23456) === '1.2346');
UI.DECIMALS_NET = oldNet;
check('G3: restore NET=1 → "1.2"', API.fmtNet(1.23456) === '1.2');

// G4: EPSILON — fmtTick-порог «целое vs дробное» (n%1 vs EPSILON)
const oldEps = UI.EPSILON;
check('G4: DEF EPS=1e-9 → fmtTick(0.3)="0.30" (0.3 > EPS)', UI.EPSILON === 1e-9 && API.fmtTick(0.3) === '0.30');
UI.EPSILON = 0.5; // порог 0.5: |0.3%1|=0.3 < 0.5 → ветка floor
check('G4: EPS=0.5 → fmtTick(0.3)="0" (0.3 < 0.5 → floor)', API.fmtTick(0.3) === '0');
check('G4: EPS=0.5 → fmtTick(0.7)="0.70" (0.7 > 0.5 → toFixed)', API.fmtTick(0.7) === '0.70');
UI.EPSILON = 0.001;
check('G4: EPS=0.001 → fmtTick(0.0005)="0.00" (0.0005 > 0.001? нет: 0.0005 < 0.001 → floor → "0")', API.fmtTick(0.0005) === '0');
UI.EPSILON = oldEps;
check('G4: restore EPS=1e-9 → fmtTick(0.3)="0.30"', API.fmtTick(0.3) === '0.30');

// G5: EPSILON=0 → всё дробное идёт через toFixed (n%1 > 0 всегда для дробных)
UI.EPSILON = 0;
check('G5: EPS=0 → fmtTick(0.3)="0.30" (дробное)', API.fmtTick(0.3) === '0.30');
check('G5: EPS=0 → fmtTick(2)="2" (целое: 2%1=0, не > 0)', API.fmtTick(2) === '2');
UI.EPSILON = oldEps;

// G6: fmtSigned НЕ зависит от DECIMALS_* напрямую (делегирование fmtTick) —
//     но знак берётся ДО fmtTick, поэтому fmtSigned(0.3) при EPS=0.5 всё ещё "+0"
const oldEps2 = UI.EPSILON;
UI.EPSILON = 0.5;
check('G6: fmtSigned(0.3) при EPS=0.5 → "+0" (знак от n>0, значение от fmtTick floor)', API.fmtSigned(0.3) === '+0');
UI.EPSILON = oldEps2;

// G7: fmtFloor/pct НЕ зависят от DECIMALS_* (нет toFixed-ветки вообще)
check('G7: fmtFloor(1.23456)="1" (floor, не format)', API.fmtFloor(1.23456) === '1');
check('G7: pct(1,3)=(1/3)*100, не зависит от DECIMALS (сырое число)', API.pct(1, 3) === (1 / 3) * 100);

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');