
const { makeAPI } = require("/home/u/society/js/tests/test_env.js");
const api = makeAPI(null, "{ state, setSlider, laborTotal, foodVal, getLaborEff, clampRoles }");
api.state.people = 120;
api.state.woodWorkers = 0;
api.state.priests = 0;
api.setSlider('food', 120);
console.log("after food=120:", JSON.stringify({ww: api.state.woodWorkers, pr: api.state.priests, food: api.foodVal(), labor: api.laborTotal()}));
api.setSlider('wood', 120);
const sum = api.foodVal() + api.state.woodWorkers + api.state.priests;
console.log("after wood=120:", JSON.stringify({ww: api.state.woodWorkers, pr: api.state.priests, food: api.foodVal(), labor: api.laborTotal(), sum}));
console.log("sum<=labor?", sum <= api.laborTotal());
