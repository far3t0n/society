# Task 130: audit-zero-pass-files

## Цель
Аудит всех test-файлов с 0 pass в suite — 12 файлов не выводят PASS/FAIL (runner их не считает)

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Список: bug-detector, stick_direct, hint_structure, distributekill, hint_ready_contract, sanitize_minuszero, runall_manifest_completeness, rendercoreversion, clampprestige, test_applyupgradebtnstate
2. [ ] Для каждого: проверить есть ли check() функции, добавить итоговый лог
3. [ ] Обновить architecture.md (тесты: 5034 → N)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 01:30
