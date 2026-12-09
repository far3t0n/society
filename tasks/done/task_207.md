# Task 207: cleanup-unused-scripts

## Цель
scripts/: 4 файла не референсятся нигде (CODING_RULES 11): audit_coverage.py, audit_perf.py, backfill_done_status.py, update_cron_prompt.py. Все созданы как одноразовые/аудит, но не вызываются из docs/scripts/cron. Удалить или переместить в tasks/archive/scripts/.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить: grep -rn "audit_coverage\|audit_perf\|backfill_done_status\|update_cron_prompt" --include="*.md" --include="*.sh" --include="*.py" . (0 результатов кроме самих скриптов)
2. [ ] Удалить 4 файла: rm scripts/audit_coverage.py scripts/audit_perf.py scripts/backfill_done_status.py scripts/update_cron_prompt.py
3. [ ] ИЛИ переместить в archive: mv scripts/{audit_coverage,audit_perf,backfill_done_status,update_cron_prompt}.py tasks/archive/scripts/
4. [ ] Запустить тесты (не должны сломаться): python3 -m unittest discover tests/
5. [ ] Bump VERSION, git commit + push, deploy

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 07:01
