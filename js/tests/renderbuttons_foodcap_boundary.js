// v12.316 (test-renderbuttons-foodcap-boundary): renderButtons(foodCap) — boundary-тесты
// параметра foodCap в costText (UPGRADES territory/yield показывают старое → новое).
// Gap: renderbuttons_boundary.js B1-B8 использует только foodCap=120; влияние foodCap
// на текст кнопок (fmtFloor(foodCap) → +STEP / ×(1+STEP)) не покрыто варьированием.
// Контракт: costText(foodCap) — foodCap из аргумента (не hardcoded), fmtFloor-семантика.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderButtons, renderUpgradeButtons, fmtFloor, fmtMult, TERR: () => CONFIG.TERR, YLD: () => CONFIG.YLD }');
const __els = API.__els;

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const setState = (over) => API.setState({ ...API.DEFAULT(), ...over });

// B1: foodCap=120 (terr0 base) → territory costText "120 → 170 мест"
{ setState({ people: 100, science: 1000, territoryLevel: 0 });
  API.renderButtons(120);
  const txt = String(__els['territory-cost'].textContent);
  check('B1: foodCap=120 → costText содержит "120"', txt.includes('120'), txt);
  check('B1: foodCap=120 → costText содержит "170" (120+TERR.STEP=50)', txt.includes('170'), txt);
  check('B1: foodCap=120 → costText содержит "мест"', txt.includes('мест'), txt); }

// B2: foodCap=620 (terr10 cap = 120+10×50=620) → "620 → 670"
{ setState({ people: 100, science: 1000, territoryLevel: 9 });
  API.renderButtons(620);
  const txt = String(__els['territory-cost'].textContent);
  check('B2: foodCap=620 → costText содержит "620"', txt.includes('620'), txt);
  check('B2: foodCap=620 → costText содержит "670" (620+50)', txt.includes('670'), txt); }

// B3: foodCap=1080 (terr10×(1+40×0.01)=620×... yld40: 120×11=... cap=terr10 620 × (1+0.4)=868? —
// foodCap передаётся как аргумент: проверяем контракт "foodCap → foodCap×(1+YLD.STEP)"
{ setState({ people: 100, science: 1000, yieldLevel: 39 });
  API.renderButtons(868);
  const txt = String(__els['yield-cost'].textContent);
  check('B3: foodCap=868 → yield costText содержит "868"', txt.includes('868'), txt);
  // 868×1.01 = 876.68 → fmtFloor = 876
  check('B3: foodCap=868 → yield costText содержит "876" (fmtFloor(868×1.01))', txt.includes('876'), txt);
  check('B3: foodCap=868 → yield costText содержит "% ёмкости"', txt.includes('% ёмкости'), txt); }

// B4: renderUpgradeButtons(120) — foodCap доходит до costText (прямой вызов)
{ setState({ people: 100, science: 1000, territoryLevel: 0 });
  API.renderUpgradeButtons(120);
  const txt = String(__els['territory-cost'].textContent);
  check('B4: renderUpgradeButtons(120) → costText "120 → 170"', txt.includes('120') && txt.includes('170'), txt); }

// B5: renderUpgradeButtons(620) — другой foodCap
{ setState({ people: 100, science: 1000, territoryLevel: 9 });
  API.renderUpgradeButtons(620);
  const txt = String(__els['territory-cost'].textContent);
  check('B5: renderUpgradeButtons(620) → costText "620 → 670"', txt.includes('620') && txt.includes('670'), txt); }

// B6: foodCap=0 → fmtFloor(0)="0", next=0+50=50 (не crash)
{ setState({ people: 100, science: 1000, territoryLevel: 0 });
  API.renderButtons(0);
  const txt = String(__els['territory-cost'].textContent);
  check('B6: foodCap=0 → costText содержит "0"', txt.includes('0'), txt);
  check('B6: foodCap=0 → costText содержит "50" (0+50)', txt.includes('50'), txt); }

// B7: дробный foodCap=120.9 → fmtFloor="120" (floor-семантика, не round)
{ setState({ people: 100, science: 1000, territoryLevel: 0 });
  API.renderButtons(120.9);
  const txt = String(__els['territory-cost'].textContent);
  check('B7: foodCap=120.9 → fmtFloor → "120" (не 121)', txt.includes('120') && !txt.includes('120.9'), txt); }

// B8: отрицательный foodCap=-10 → fmtFloor(-10)="-10" (не crash)
{ setState({ people: 100, science: 1000, territoryLevel: 0 });
  API.renderButtons(-10);
  const txt = String(__els['territory-cost'].textContent);
  check('B8: foodCap=-10 → не crash, costText — строка', typeof txt === 'string' && txt.length > 0, txt); }

// B9: foodCap НЕ влияет на literacy costText (только terr/yld)
{ setState({ people: 100, science: 1000, literacyLevel: 0 });
  API.renderButtons(120);
  const txt120 = String(__els['literacy-cost'].textContent);
  API.renderButtons(1080);
  const txt1080 = String(__els['literacy-cost'].textContent);
  check('B9: foodCap не влияет на literacy costText (120 === 1080)', txt120 === txt1080, txt120 + ' vs ' + txt1080); }

// B10: integration — terr9 (cost terr9), foodCap=620: текст показывает текущий уровень через аргумент
{ setState({ people: 100, science: 100000, territoryLevel: 9 });
  API.renderButtons(620); // terr10 cap = 620 при terr9
  const txt = String(__els['territory-cost'].textContent);
  check('B10: terr9 + foodCap=620 → enabled + "620 → 670"', __els['btn-territory'].disabled === false && txt.includes('620'), txt); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');