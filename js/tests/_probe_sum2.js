const { makeAPI } = require("/home/u/society/js/tests/test_env.js");

function scenario(name, fn) {
  const api = makeAPI(null, "{ state, setSlider, laborTotal, foodVal, getLaborEff, clampRoles, renderSliders, sliderSpecs }");
  api.state.people = 120;
  api.state.woodWorkers = 0;
  api.state.priests = 0;
  fn(api);
  const sum = api.foodVal() + api.state.woodWorkers + api.state.priests;
  console.log(name, JSON.stringify({ww: api.state.woodWorkers, pr: api.state.priests, food: api.foodVal(), labor: api.laborTotal(), sum, ok: sum <= api.laborTotal() + 1e-9}));
}

// Exact repro from task: people=120, renderSliders, food=120, wood=120
scenario("A task-repro", (api) => {
  api.renderSliders();
  api.setSlider('food', 120);
  api.setSlider('wood', 120);
});

// Without renderSliders
scenario("B no-render", (api) => {
  api.setSlider('food', 120);
  api.setSlider('wood', 120);
});

// Direct state mutation (as if save was tampered)
scenario("C direct-mutate", (api) => {
  api.state.woodWorkers = 120;
  api.state.priests = 0;
  api.clampRoles();
});

// food=120 then wood via slider max (drag simulation)
scenario("D wood-max-drag", (api) => {
  api.setSlider('food', 120);
  const specs = api.sliderSpecs();
  api.setSlider('wood', specs.wood.max);
});

// sci first, then wood
scenario("E sci-then-wood", (api) => {
  api.setSlider('food', 120);
  api.setSlider('sci', 120);
  api.setSlider('wood', 120);
});

// wood then food
scenario("F wood-then-food", (api) => {
  api.setSlider('wood', 120);
  api.setSlider('food', 120);
});

// eff>1: people=120, lit=10 → labor=132; food=132, wood=132
scenario("G eff>1", (api) => {
  api.state.literacyLevel = 10;
  api.setSlider('food', 132);
  api.setSlider('wood', 132);
});