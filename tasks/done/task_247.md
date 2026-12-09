# Task 247: test-computefood-boundary-edges

## Цель
computeFood() имеет basic tests (computefood_edge_cases.js, 22 PASS), но отсутствуют boundary tests для:
1. people=0 (минимальное состояние)
2. eff=0 (нет работников)
3. cap=0 (territoryLevel=0, стартовая позиция)
4. Very large people (>1000) — performance check
5. Negative surplus scenarios (consumption > production)

## Контекст
- Файлы: js/tests/computefood_edge_cases.js (существующий), js/state.js (computeFood)
- Баг/фича: Missing boundary coverage
- Precedent: tasks 243 (test-resetCycle-helpers), 238 (add_task CLI + test)

## Шаги
1. [ ] Прочитать js/tests/computefood_edge_cases.js (существующие тесты)
2. [ ] Добавить tests для people=0, eff=0, cap=0
3. [ ] Добавить test для very large people (>1000)
4. [ ] Добавить test для negative surplus (consumption > production)
5. [ ] node js/tests/run-all.js (все tests должны PASS)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 10:02
