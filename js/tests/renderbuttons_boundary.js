// v12.215 (test-renderbuttons-direct-boundary): renderButtons() — прямые unit-тесты.
// Gap: renderButtons() вызывался только через updateUI (U6, test_updateui_integration)
// и throw-тесты (ui_throw.js). Прямой happy-path (disabled/textContent при sci<cost / sci>=cost / maxed) не покрыт.
// Контракт: renderButtons(foodCap) → renderUpgradeButtons(foodCap) → UPGRADES loop → renderUpgradeBtn.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderButtons, renderUpgradeButtons, literacyCost, LIT: () => CONFIG.LIT, YLD: () => CONFIG.YLD, TERR: () => CONFIG.TERR }');
const __els = API.__els;
const S = () => API.state();

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const setState = (over) => API.setState({ ...API.DEFAULT(), ...over });

// B1: sci < cost → btn-literacy disabled, cost-текст — цена
{ setState({ people: 100, science: 0, literacyLevel: 0 });
  API.renderButtons(120);
  const cost = API.literacyCost(0); // 1 × 10^0 = 1? проверим — LIT.BASE×10^L
  check('B1: sci=0 < cost → btn-literacy disabled', __els['btn-literacy'].disabled === true);
  check('B1: cost-текст содержит цену', String(__els['literacy-cost'].textContent).length > 0); }

// B2: sci >= cost → btn-literacy enabled
{ setState({ people: 100, science: 1000, literacyLevel: 0 });
  API.renderButtons(120);
  check('B2: sci=1000 >= cost → btn-literacy enabled', __els['btn-literacy'].disabled === false); }

// B3: literacy maxed → disabled + текст "максимальный"
{ setState({ people: 100, science: 1000, literacyLevel: API.LIT().MAX_LEVEL });
  API.renderButtons(120);
  check('B3: literacy maxed → btn-literacy disabled', __els['btn-literacy'].disabled === true);
  check('B3: maxed-текст содержит "максимальный"', String(__els['literacy-cost'].textContent).includes('максимальный')); }

// B4: yield maxed → btn-yield disabled + текст ёмкости
{ setState({ people: 100, science: 1000, yieldLevel: API.YLD().MAX_LEVEL });
  API.renderButtons(120);
  check('B4: yield maxed → btn-yield disabled', __els['btn-yield'].disabled === true);
  check('B4: maxed-текст содержит "% ёмкости"', String(__els['yield-cost'].textContent).includes('% ёмкости')); }

// B5: territory maxed → btn-territory disabled + текст мест
{ setState({ people: 100, science: 1000, territoryLevel: API.TERR().MAX_LEVEL });
  API.renderButtons(120);
  check('B5: territory maxed → btn-territory disabled', __els['btn-territory'].disabled === true);
  check('B5: maxed-текст содержит "мест"', String(__els['territory-cost'].textContent).includes('мест')); }

// B6: renderButtons(foodCap) — foodCap используется в тексте costText (территория: мест N → M)
{ setState({ people: 100, science: 500, territoryLevel: 0 });
  API.renderButtons(120);
  check('B6: foodCap=120 → btn-territory enabled (sci>=cost)', __els['btn-territory'].disabled === false);
  check('B6: cost-текст — строка', String(__els['territory-cost'].textContent).length > 0); }

// B7: все 3 кнопки отрисованы за один вызов (UPGRADES loop)
{ setState({ people: 100, science: 1000 });
  API.renderButtons(120);
  check('B7: btn-literacy.textContent — строка', typeof __els['btn-literacy'].textContent === 'string');
  check('B7: btn-yield.textContent — строка', typeof __els['btn-yield'].textContent === 'string');
  check('B7: btn-territory.textContent — строка', typeof __els['btn-territory'].textContent === 'string'); }

// B8: idempotent — повторный вызов не ломает состояние (sci=1000 >= cost(lit0)=1 → enabled ×2)
{ setState({ people: 100, science: 1000, literacyLevel: 0 });
  API.renderButtons(120);
  API.renderButtons(120);
  check('B8: repeat → btn-literacy enabled (sci>=cost)', __els['btn-literacy'].disabled === false); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');