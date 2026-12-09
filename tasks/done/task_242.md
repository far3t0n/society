# Task 242: research-log-rotation

## Цель
state/research_log.md вырос до 1114 строк (порог 1000, превышение ~11%).Archive: state/research_log_archive.md (1854 строки). Precedent: task 190 — ротация 76KB→33KB. Нужна автоматизация: скрипт или проверка в verify_deploy.sh, чтобы ротация происходила при >1000 строк (перенос старых записей в archive). Файлы: state/research_log.md, state/research_log_archive.md, scripts/.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать scripts/rotate_research_log.py: если >1000 строк, перенести старые записи в archive
2. [ ] Запустить скрипт: ротация research_log.md
3. [ ] Обновить verify_deploy.sh: проверка размера research_log.md (warning при >1000)
4. [ ] Тест: verify_deploy.sh PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 09:36
