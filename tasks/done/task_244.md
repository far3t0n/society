# Task 244: docs-coderrules-test-count-sync

## Цель
CODING_RULES.md:71 заявляет '327 файлов' тестов, реально 328 (js/tests/*.js). architecture.md:74 заявляет 324. Рассинхрон между двумя документами и реальностью. Precedent: task 133 — docs-architecture-sync. Файлы: CODING_RULES.md:71, architecture.md:74.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Подсчитать реально: ls js/tests/*.js | wc -l
2. [ ] Обновить CODING_RULES.md:71 и architecture.md:74 под реальное число
3. [ ] Проверить тесты PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 09:36
