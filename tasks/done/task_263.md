# Task 263: research-log-rotation

## Цель
research_log.md ~900 lines, threshold 1000 → archival when exceeded

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Мониторить размер research_log.md
2. [ ] Когда >1000 строк: move old entries to state/research_log_archive_YYYYMMDD.md
3. [ ] Оставить последние ~200 строк в основном файле

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 11:22
