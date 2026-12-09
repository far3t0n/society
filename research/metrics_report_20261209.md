# Society Code Metrics Report — 2026-12-09

**Version:** v12.621  
**Date:** 2026-12-09 12:50

## Production Code (js/*.js)

**Total LOC:** 1791 lines across 23 files

### Top 10 Files by LOC

| File | Lines | Role |
|------|-------|------|
| state.js | 163 | Core state management |
| ui.js | 159 | UI orchestrator |
| slider-input.js | 141 | Slider input handlers |
| slider-render.js | 132 | Slider rendering |
| main.js | 132 | Entry point |
| game.js | 125 | Game loop |
| core.js | 115 | Core rendering |
| config.js | 94 | Configuration |
| buttons.js | 88 | Upgrade buttons |
| tick-cycle.js | 76 | Tick visualization |

### Average File Size
- **Mean:** 77.9 lines
- **Median:** 76 lines
- **Min:** 12 lines (territory.js)
- **Max:** 163 lines (state.js)

### CODING_RULES Compliance
- ✅ All functions <20 lines (check_long_functions.py PASS)
- ✅ 0 TODO/FIXME/XXX in production JS
- ✅ 0 console.log in production

## Test Code (js/tests/*.js)

**Total LOC:** 35,576 lines across 339 files  
**Test Count:** 6533 PASS, 0 FAIL

### Top 5 Largest Test Files

| File | Lines | Type |
|------|-------|------|
| sim.js | 585 | Simulation |
| layout.js | 472 | Layout tests |
| core_render.js | 413 | Core rendering |
| run-all.js | 380 | Test runner |
| tickdelta_render.js | 323 | Tick delta rendering |

### Test Coverage
- **Production files:** 23
- **Test files:** 339
- **Test ratio:** 14.7 test files per production file
- **Orphan tests:** 0 (all tests in run-all.js)
- **Helper files:** 3 (test_env.js, bug-detector.js, dom_smoke.js)

## Code Quality

### Function Complexity
- ✅ All functions <20 lines (CODING_RULES 2)
- ✅ Single responsibility per function
- ✅ No nested function complexity

### Code Duplication
- ✅ No magic numbers (all in config.js)
- ✅ Shared logic in utility functions (formatters.js)
- ✅ Single source of truth for constants

### Test Quality
- ✅ Unit tests: pure functions (computeFood, sciCost, fmtTick)
- ✅ Boundary tests: edge cases (0, Infinity, NaN)
- ✅ Integration tests: gameTick pipeline, DOM rendering
- ✅ Regression tests: classic scenarios (growth, famine, upgrades)

## Recommendations

1. **Maintain test-to-code ratio** — 14.7:1 is healthy
2. **Monitor file sizes** — state.js (163 lines) approaching limit, consider split if grows
3. **Keep functions <20 lines** — enforced by check_long_functions.py
4. **Continue boundary testing** — good coverage of edge cases

## Conclusion

Codebase is clean, well-tested, and follows CODING_RULES. No immediate refactoring needed. System stable at v12.621.
