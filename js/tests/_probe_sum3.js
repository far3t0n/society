const { makeAPI } = require("/home/u/society/js/tests/test_env.js");

// Simulate real UI: bindSliderListeners + input events
function scenario(name, fn) {
  const api = makeAPI(['main.js'], "{ state, setSlider, laborTotal, foodVal, initSliders, renderSliders, bindSliderListeners, document }");
  api.state.people = 120;
  api.state.woodWorkers = 0;
  api.state.priests = 0;
  fn(api);
  const sum = api.foodVal() + api.state.woodWorkers + api.state.priests;
  console.log(name, JSON.stringify({ww: api.state.woodWorkers, pr: api.state.priests, food: api.foodVal(), labor: api.laborTotal(), sum, ok: sum <= api.laborTotal() + 1e-9}));
}

// Init sliders, fire input events via DOM handlers
scenario("H input-events", (api) => {
  const slidersEl = api.document.getElementById('sliders');
  api.initSliders(slidersEl);
  // food input = 120
  const foodInp = api.document.getElementById('sl-food');
  foodInp.value = '120';
  foodInp.valueAsNumber = 120;
  if (foodInp._handlers && foodInp._handlers.input) {
    foodInp._handlers.input({ target: foodInp });
  }
  // wood input = 120
  const woodInp = api.document.getElementById('sl-wood');
  woodInp.value = '120';
  woodInp.valueAsNumber = 120;
  if (woodInp._handlers && woodInp._handlers.input) {
    woodInp._handlers.input({ target: woodInp });
  }
});

// + button clicks
scenario("I plus-buttons", (api) => {
  const slidersEl = api.document.getElementById('sliders');
  api.initSliders(slidersEl);
  // food +
  const foodUp = api.document.getElementById('sl-food-p');
  for (let i = 0; i < 130; i++) {
    if (foodUp._handlers && foodUp._handlers.click) foodUp._handlers.click();
  }
  // wood +
  const woodUp = api.document.getElementById('sl-wood-p');
  for (let i = 0; i < 130; i++) {
    if (woodUp._handlers && woodUp._handlers.click) woodUp._handlers.click();
  }
});

// Pin then wood drag
scenario("J pin-then-wood", (api) => {
  api.state.woodWorkers = 0;
  api.state.priests = 0;
  // pin food (ww=0, pr=0, food=labor=120)
  const pinBtn = api.document.getElementById('sl-pin');
  if (pinBtn._handlers && pinBtn._handlers.click) pinBtn._handlers.click();
  // wood = 120 (max)
  api.setSlider('wood', 120);
});

// Unpin then set both
scenario("K unpin-then-both", (api) => {
  api.state.woodWorkers = 0;
  api.state.priests = 0;
  const pinBtn = api.document.getElementById('sl-pin');
  if (pinBtn._handlers && pinBtn._handlers.click) pinBtn._handlers.click();
  // unpin
  if (pinBtn._handlers && pinBtn._handlers.click) pinBtn._handlers.click();
  api.setSlider('food', 120);
  api.setSlider('wood', 120);
});