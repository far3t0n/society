# Task 066: test-save-load-corrupted-boundary

## Цель
Integration-тесты повреждённых save-данных

## Контекст
- Файлы: js/tests/save_load_corrupted_integration.js (новый), js/tests/run-all.js, js/config.js, architecture.md
- Баг/фича: существующие тесты (loadstate_boundary, sanitizestate_boundary) покрывают unit sanitizeState, но нет integration-тестов полного цикла save → corrupt → load → recovery для всех типов повреждений.

## Шаги
1. [x] Изучить существующие тесты: loadstate_boundary (L1-L10), saveload_roundtrip (R1-R10), sanitizestate_boundary
2. [x] Изучить loadState() pipeline: JSON.parse → sanitizeState → fallback DEFAULT_STATE
3. [x] Написать integration-тест с 10 сценариями повреждения (C1-C10):
   - C1: невалидный JSON (truncated string)
   - C2: JSON null
   - C3: JSON array [1,2,3]
   - C4: partial keys (missing science, tick)
   - C5: extra keys (unknown fields)
   - C6: non-numeric values (people: "abc", science: null)
   - C7: negative values (people: -5, tick: -10)
   - C8: zero values (people: 0, science: 0)
   - C9: empty string
   - C10: very large JSON (stress test)
4. [x] Проверить: каждый случай → loadState не бросает, возвращает sanitize-result или DEFAULT
5. [x] Добавить в run-all.js (307 тестов, +29 проверок)
6. [x] Test PASS: 5890 PASS, 0 FAIL → COMMIT

## Критерии
- Тесты PASS ✓ (5890 PASS)
- Browser check (если UI) — N/A (только save/load логика)

## Статус: complete
## Приоритет: P3
## Создано: 2026-12-08 22:05
## Завершено: 2026-12-08 22:20 (v12.513)
