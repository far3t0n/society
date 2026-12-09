# Task 199: archive-done-old-tasks

## Цель
tasks/done_old_20261208/ — 97 .md файлов (396K), дубликаты уже завершённых задач из December 8. Оригинальный tar.gz (done_archive_2026-12-08.tar.gz) удалён task 196, но директория осталась. Ни один скрипт/тест/док не референсится. Трекается в source git (97 файлов) + deploy git (97 файлов). CODING_RULES 11: чистить мёртвое. Шаги: 1) git rm -r tasks/done_old_20261208/; 2) удалить из deploy; 3) commit source + deploy; 4) verify_deploy.sh → exit 0

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] git rm -r tasks/done_old_20261208/
2. [ ] rm -rf /tmp/far3t0n.github.io/society/tasks/done_old_20261208/
3. [ ] deploy git rm --cached + commit + push
4. [ ] source commit + push
5. [ ] verify_deploy.sh → exit 0

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 06:23
