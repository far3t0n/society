# Task 095: integration-test-tickdelta-cache

**Priority:** P3  
**Category:** testing  
**Estimated size:** M (45 min)

## Problem
js/tickdelta.js имеет кэш tddeltaCellCache, но нет integration-теста на полную сцену:
- Boundary-тесты есть (tddelta_cell_cache_boundary.js, 9 pass)
- Но нет теста: "populate cache → modify → verify recalculation"

## Task
1. Создать js/tests/tickdelta_cache_integration.js
2. Тест-кейсы:
   - Populate cache с initial state
   - Modify state (food changed)
   - Verify recalculation происходит
   - Verify cache invalidated при state change
3. Интегрировать в run-all.js

## Files
- `/home/u/society/js/tests/tickdelta_cache_integration.js` (new)
- `/home/u/society/js/tests/run-all.js` — добавить require

## Verification
- `node js/tests/tickdelta_cache_integration.js` — все tests PASS
- Total test count: +4-6 новых tests
