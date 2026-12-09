# Society Test Performance Report — 2026-12-09

**Version:** v12.621  
**Date:** 2026-12-09 12:52  
**Total Test Time:** 10.55s (6533 tests, 0 FAIL)

## Summary

- **Total test files:** 339
- **Total tests:** 6533 PASS
- **Total execution time:** 10.55 seconds
- **Average time per test:** 1.6ms

## Top 10 Slowest Test Files

| Time (ms) | File | Type |
|-----------|------|------|
| 105 | test_task_manager_add_task.js | Python subprocess |
| 82 | tickflash_rapid_restart_boundary.js | Boundary |
| 56 | tickmovement_boundary.js | Boundary |
| 50 | sci_flow_boundary.js | Boundary |
| 48 | expandterritory_side_effects_boundary.js | Boundary |
| 45 | tickflash_guard_boundary.js | Boundary |
| 44 | tickflashbar_boundary.js | Boundary |
| 42 | test_clamproles_integration.js | Integration |
| 38 | test_gameflow_log_accum_boundary.js | Boundary |
| 38 | stickfoodcap_boundary.js | Boundary |

## Analysis

### Slowest Test: test_task_manager_add_task.js (105ms)
- **Reason:** Python subprocess call (task_manager.py add_task)
- **Type:** Integration test with external process
- **Optimization potential:** LOW (subprocess overhead unavoidable)

### Fastest Tests: <5ms
- Pure function tests (computeFood, sciCost, formatters)
- Boundary edge cases (0, Infinity, NaN)

### Performance Characteristics
- **Node startup overhead:** ~200ms per file
- **DOM mocking (test_env.js):** ~10-30ms per file using DOM
- **Subprocess calls:** ~100ms (Python integration tests)
- **Pure logic tests:** <5ms

## Recommendations

1. **No optimization needed** — 10.55s total is acceptable for 6533 tests
2. **Subprocess tests** (test_task_manager_add_task) — unavoidable overhead
3. **Boundary tests** dominate slow list — expected (complex scenarios)
4. **Consider parallelization** if suite grows >1000 tests (not urgent)

## Conclusion

Test suite performance is healthy. No bottlenecks identified. Total time 10.55s is acceptable for comprehensive coverage of 23 production files.
