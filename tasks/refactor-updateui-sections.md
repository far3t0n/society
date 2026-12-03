# refactor-updateui-sections (P3)

**Статус:** active

**Цель:** `updateUI()` в js/ui.js — 22 строки, 9 подвызовов (renderCore/renderLog/renderTickDelta/renderDonut/renderButtons/renderSliders/renderBalance/renderHint/renderProgress) влиты в тело.
Разбить по паттерну v12.37 (refactor-flashexternals-table): таблица `UI_SECTIONS = [fn, fn, ...]` + `for`-цикл.

**Критерии:**
1. `updateUI()` ≤ 15 строк: computeFood/noTick/d + таблица + цикл.
2. Поведение 1:1 — все 9 подфункции вызываются в том же порядке, те же аргументы (food/noTick/d).
3. `node js/tests/run-all.js` → 0 FAIL (включая updateui_render.js — 29 unit).
4. `node js/tests/dom_smoke.js` → PASS.

**Запреты:** не менять порядок подвызовов, не трогать подфункции, не новые сущности.
