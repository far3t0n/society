# Task 180: dead-code-foodworkers-state-key

## Цель
DEFAULT_STATE.foodWorkers (js/state.js:10) — мёртвый ключ: v12.491 (task 001 step 2/6) добавил его, но step 3/6 (прямое управление слайдером) был REVERTED (efdc653). Сейчас foodWorkers читается только в DEFAULT_STATE + 2 тестах, ни один runtime-путь не пишет. CODING_RULES 11: удалять мёртвый код. Шаги: 1) удалить ключ из DEFAULT_STATE; 2) обновить state_structure_keys_boundary.js (11→10 ключей); 3) убрать foodWorkers из setState в computefood_edge_cases.js E6 (он не используетсяcomputeFood); 4) прогнать suite; 5) browser check (игра грузится, слайдеры работают); 6) bump VERSION + sync cache-bust; 7) commit + deploy.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] удалить foodWorkers из DEFAULT_STATE
2. [ ] обновить state_structure_keys_boundary.js
3. [ ] обновить computefood_edge_cases.js E6
4. [ ] suite PASS
5. [ ] browser check
6. [ ] VERSION bump + commit + deploy

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 05:10
