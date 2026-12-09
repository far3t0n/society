# Task 299: docs-architecture-sync-v12.624

## Цель
Sync architecture.md с v12.624: header v12.623→v12.624, footer v12.623→v12.624, changelog добавить v12.624 (task-298: test-foodcap-cache-invalidation)

## Контекст
- Файлы: architecture.md
- Баг: рассинхрон версий между config.js (v12.624) и architecture.md (v12.623)

## Шаги
1. [ ] Обновить header: "Версия: v12.623" → "Версия: v12.624"
2. [ ] Обновить footer: "*Документация обновлена: 2026-12-09 (v12.623)*" → "(v12.624)"
3. [ ] Добавить в changelog: "**v12.624** — task 298: test-foodcap-cache-invalidation — C1-C5 тесты"

## Критерии
- Все упоминания v12.624
- Тесты PASS
- Git commit + deploy sync

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-09 13:22
