// v12.250 (test-computefood-integration): computeFood() → renderBalance() интеграция.
// Gap: computefood_direct_boundary (F1-F12) = computeFood() unit, renderbalance_max_boundary (B1-B9)
// = renderBalance с синтетическим food-объектом. Прямых тестов «computeFood() как вход renderBalance()» не было.
// Контракт v0.22: balance — рендер того же food-объекта, что и game-math (единая точка).
// B1-B8: живой food из computeFood() в renderBalance — produced/cons/net/max/marker согласованы.
// Код игры НЕ тронут — только тестовое покрытие.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, computeFood, renderBalance, UI: () => CONFIG.UI, fmtTick, fmtSigned, pct }');
const __els = API.__els;

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
function near(a, b) { return Math.abs(a - b) < 1e-6; }

function setState(overrides) {
    API.setState({ ...API.DEFAULT(), ...overrides });
}
function html() { return __els['balance'].innerHTML; }

// B1: живой food (p=100 ww=20 pr=20) → renderBalance рендерит produced из computeFood (не синтетику)
// v12.680 (task 179 fix): foodLabor = laborTotal - ww - priests = 60, produced = 60 + bonus = 86.67.
{
    setState({ people: 100, woodWorkers: 20, priests: 20 });
    const food = API.computeFood();
    API.renderBalance(food);
    const h = html();
    // produced=86.67 (foodLabor×eff+bonus), cons=100, max=200 → marker left=43.33%, nums: 0/+200
    check('B1: marker left = pct(produced=86.67, max=200) = 43.33%', h.includes('bl-marker" style="left:' + API.pct(food.produced, Math.max(2*food.consumption, food.produced, 1)) + '%'));
    check('B1: blNums содержит 0 и max=200', h.includes('<span>0</span>') && h.includes(API.fmtTick(Math.max(2 * food.consumption, food.produced, 1))));
}

// B2: center-дуга = consumption (live), marker = produced (live) — согласованность одного объекта
{
    setState({ people: 80, woodWorkers: 10 });
    const food = API.computeFood(); // produced=93.33, cons=80, max=160
    API.renderBalance(food);
    const h = html();
    check('B2: deficit width = pct(cons, max) = 50%', h.includes('width:' + API.pct(food.consumption, 160) + '%'));
    check('B2: marker left = pct(produced, max) = 58.33%', h.includes('left:' + API.pct(food.produced, 160) + '%'));
    check('B2: center left = cons', h.includes('bl-center" style="left:' + API.pct(food.consumption, 160) + '%'));
}

// B3: net-класс в blNums = знак live netSurplus (surplus p=80 ww=10 → pos)
{
    setState({ people: 80, woodWorkers: 10 });
    const food = API.computeFood(); // net = 93.33 - 80 > 0
    API.renderBalance(food);
    check('B3: netSurplus>0 → bl-net pos', food.netSurplus > 0 && html().includes('bl-net pos'));
}

// B4: deficit live (p=120 cap-wall, ww=0 → net=0? cons=120 prod=120 → net=0 zero-класс)
{
    setState({ people: 120, woodWorkers: 0, priests: 0 });
    const food = API.computeFood(); // produced=120, cons=120, net=0
    API.renderBalance(food);
    check('B4: net=0 → bl-net без класса', html().includes('bl-net "'));
    check('B4: p=cap → marker left=pct(120,240)=50%', html().includes('bl-marker" style="left:50%'));
}

// B5: negative live net невозможен без ww<0, но cons>prod при p>cap — p=200 ww=0: prod=120 cons=200 net=-80 → neg
{
    setState({ people: 200, woodWorkers: 0, priests: 0 });
    const food = API.computeFood(); // produced=min(120,200)=120, cons=200, net=-80
    API.renderBalance(food);
    check('B5: net<0 → bl-net neg', food.netSurplus < 0 && html().includes('bl-net neg'));
    check('B5: max = 2×cons = 400 (deficit>produced)', html().includes(API.fmtTick(400)));
}

// B6: edge p=0 — живой food (0,0,0) → max=1 guard, нет NaN/Infinity в HTML
{
    setState({ people: 0, woodWorkers: 0, priests: 0 });
    const food = API.computeFood();
    API.renderBalance(food);
    const h = html();
    check('B6: p=0 → HTML без NaN', !h.includes('NaN'));
    check('B6: p=0 → HTML без Infinity', !h.includes('Infinity'));
    check('B6: p=0 → max=1 (guard)', h.includes(API.fmtTick(1)));
}

// B7: дробный live food (p=100.5) — fmtTick в blNums, center=50% (100.5/201=50%)
{
    setState({ people: 100.5, woodWorkers: 0, priests: 0 });
    const food = API.computeFood(); // produced=100.5, cons=100.5, net=0
    API.renderBalance(food);
    // max = 2×100.5 = 201 → fmtTick(201)="201"
    check('B7: max=201 → fmtTick(201) в blNums', html().includes(API.fmtTick(201)));
    check('B7: cons=100.5, max=201 → center left=50% (ровно)', html().includes('bl-center" style="left:50%'));
    check('B7: produced=100.5 → marker left=50% (ровно)', html().includes('bl-marker" style="left:50%'));
    check('B7: нет NaN в HTML', !html().includes('NaN'));
}

// B8: согласованность series — 3 state-мутации подряд, каждый render = свежий food
{
    setState({ people: 100 });
    API.renderBalance(API.computeFood());
    const h1 = html();
    setState({ people: 110 });
    API.renderBalance(API.computeFood());
    const h2 = html();
    setState({ people: 200 });
    API.renderBalance(API.computeFood());
    const h3 = html();
    check('B8: p=100 → p=110 → p=200 все HTML различны', h1 !== h2 && h2 !== h3 && h1 !== h3);
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
