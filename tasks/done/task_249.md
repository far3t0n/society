# Task 249: test-save-load-integration

## Цель
Добавить integration test для полного save/load cycle:
1. Изменить state (people, science, territoryLevel)
2. saveState()
3. Clear localStorage
4. loadState()
5. Verify state восстановлен корректно
6. Test corrupted save scenarios (malformed JSON, missing keys)

## Контекст
- Файлы: js/state.js (loadState, saveState, sanitizeState)
- Баг/фича: Missing integration coverage for save/load
- Precedent: task 243 (test-resetCycle-helpers), task 238 (add_task CLI + test)

## Шаги
1. [ ] Прочитать js/state.js (loadState, saveState, sanitizeState)
2. [ ] Прочитать существующие tests (если есть)
3. [ ] Создать js/tests/test_save_load_integration.js
4. [ ] Test: normal save/load cycle
5. [ ] Test: corrupted JSON (malformed)
6. [ ] Test: missing keys (partial save)
7. [ ] Test: extra keys (unknown keys from old save)
8. [ ] node js/tests/run-all.js (все tests должны PASS)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 10:02
