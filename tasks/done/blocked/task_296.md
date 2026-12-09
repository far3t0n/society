# Task 296: audit-research-log-size

## Цель
research_log.md вырос до 400+ строк. Проверить есть ли rotate_research_log.py и когда последний раз ротировали. Archive если нужно.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. cat scripts/rotate_research_log.py 2. wc -l state/research_log.md state/research_log_archive.md 3. Ротировать если >500 строк

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-09 13:13
