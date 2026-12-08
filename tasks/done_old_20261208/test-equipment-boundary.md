# test-equipment-boundary

**Приоритет:** 3 (тесты — CODING_RULES 4)

## Проблема
`renderCoreEquipment` (core.js) — eq = stickConsumption()/max(1, people),
eqPct = round(pct(eq×100, 100)), #stickTicks + #eq-fill width + classList eq-0.
Покрыт 2 слабыми кейсами (P3: 0% guard, P3b: только «в диапазоне 0-100»).
Дыры: wall-кламп (production = min(ww×4, people) → eq >1 не существует),
cap-кламп (consumption = min(prod, people, foodCapSlots)), people=1 guard
(Math.max(1, p)), eq-0 toggle, dробный eq (round), exact-100% (boundary).

## Что делать
1. Новый файл js/tests/equipment_boundary.js (фабрика test_env.js):
   - E1: ww=10, people=100 → prod = min(40, 100) = 40, cons = 40, eq = 0.4 → "40%", eq-fill "40%", без eq-0
   - E2: people=20, ww=10 → prod = min(40, 20) = 20, cons = 20, eq = 1.0 → "100%" (wall-кламп: production ≤ people — eq не >1)
   - E3: people=1, ww=10 → prod = min(40, 1) = 1, cons = 1, eq = 1/1 = 1.0 → "100%" (guard Math.max(1, 1))
   - E4: people=0 → prod = 0, cons = 0, eq = 0/1 = 0 → "0%", eq-0 true (guard max(1, 0))
   - E5: people=500, ww=10 → prod = min(40, 500) = 40, cons = 40, eq = 0.08 → "8%", без eq-0
   - E6: people=30, ww=10 → prod = min(40, 30) = 30, cons = 30, eq = 1.0 → "100%" (exact wall)
   - E7: people=120, ww=10, territoryLevel=0, yieldLevel=0 → cap = 120, prod = 40, cons = 40, eq = 40/120 = 0.333 → "33%" (дробный eq, round)
   - E8: people=40, ww=10 → prod = min(40, 40) = 40, cons = 40, eq = 1.0 → "100%" (prod = people exact)
   - E9: people=100, ww=1 → prod = 4, cons = 4, eq = 0.04 → "4%", без eq-0
   - E10: eq-fill width === #stickTicks textContent (инвариант, E1-E9)
2. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+10).
