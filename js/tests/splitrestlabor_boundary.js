// v12.223 (test-splitrestlabor-boundary): splitRestLabor() (js/sliders.js:95) — direct unit-coverage.
// Gap: 0 прямого покрытия — unpinFood/unpinAndSetFood тестируются, но splitRestLabor никогда напрямую.
// Контракт v12.116: half=floor(labor×0.5), priests=ceil(labor−half) — ЦЕЛОЕ при дробном labor.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, splitRestLabor, DEFAULT: () => DEFAULT_STATE }');
const S = () => API.state();

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const setState = (over) => API.setState({ ...API.DEFAULT(), ...over });

// S1: базовый — labor=100 → wood=50, priests=50
{
    const r = API.splitRestLabor(100);
    check('S1: labor=100 → wood=50', r.wood === 50, r.wood);
    check('S1: labor=100 → priests=50', r.priests === 50, r.priests);
}

// S2: дробный labor (eff>1): labor=101 → wood=50, priests=51 (ceil остаток)
{
    const r = API.splitRestLabor(101);
    check('S2: labor=101 → wood=50 (floor(50.5)=50)', r.wood === 50, r.wood);
    check('S2: labor=101 → priests=51 (ceil(51)=51)', r.priests === 51, r.priests);
}

// S3: labor=0 → wood=0, priests=0
{
    const r = API.splitRestLabor(0);
    check('S3: labor=0 → wood=0', r.wood === 0, r.wood);
    check('S3: labor=0 → priests=0', r.priests === 0, r.priests);
}

// S4: labor=1 → wood=0 (floor(0.5)=0), priests=1 (ceil(1)=1)
{
    const r = API.splitRestLabor(1);
    check('S4: labor=1 → wood=0 (floor(0.5)=0)', r.wood === 0, r.wood);
    check('S4: labor=1 → priests=1 (ceil(1)=1)', r.priests === 1, r.priests);
}

// S5: labor=1.5 → wood=0 (floor(0.75)=0), priests=2 (ceil(1.5)=2)
{
    const r = API.splitRestLabor(1.5);
    check('S5: labor=1.5 → wood=0 (floor(0.75)=0)', r.wood === 0, r.wood);
    check('S5: labor=1.5 → priests=2 (ceil(1.5)=2)', r.priests === 2, r.priests);
}

// S6: labor=2.9 → wood=1 (floor(1.45)=1), priests=2 (ceil(1.9)=2)
{
    const r = API.splitRestLabor(2.9);
    check('S6: labor=2.9 → wood=1 (floor(1.45)=1)', r.wood === 1, r.wood);
    check('S6: labor=2.9 → priests=2 (ceil(1.9)=2)', r.priests === 2, r.priests);
}

// S7: idempotent — 2 вызова = одно значение
{
    const a = API.splitRestLabor(100), b = API.splitRestLabor(100);
    check('S7: idempotent (wood)', a.wood === b.wood, a.wood + '/' + b.wood);
    check('S7: idempotent (priests)', a.priests === b.priests, a.priests + '/' + b.priests);
}

// S8: sum invariant — wood+priests = labor+1 при дробном labor (floor+ceil), = labor при целом
{
    const r1 = API.splitRestLabor(100);
    check('S8: labor=100 (целый) → sum=100', r1.wood + r1.priests === 100, r1.wood + r1.priests);
    const r2 = API.splitRestLabor(101);
    check('S8: labor=101 (целый) → sum=101', r2.wood + r2.priests === 101, r2.wood + r2.priests);
    const r3 = API.splitRestLabor(1.5);
    check('S8: labor=1.5 (дробный) → sum=2 (floor+ceil)', r3.wood + r3.priests === 2, r3.wood + r3.priests);
    const r4 = API.splitRestLabor(2.9);
    check('S8: labor=2.9 (дробный) → sum=3 (floor+ceil)', r4.wood + r4.priests === 3, r4.wood + r4.priests);
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAIL');
process.exit(failures ? 1 : 0);
