# Task 200: fix-png-git-divergence

## Цель
research/*.png: source .gitignore игнорирует *.png (0 tracked), deploy git трекает 10 png файлов (добавлены до task 195, когда .gitignore ещё не покрывал research/). Divergence: source не коммитит png, deploy имеет их в git. verify_deploy.sh не ловит (diff -rq видит файлы на диске, не git状态). Fix: deploy git rm --cached research/*.png (оставить на диске для Pages) ИЛИ принять что deploy трекает png и добавить !society/research/*.png в deploy .gitignore. Предпочтительно: git rm --cached (source не трогает).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] cd /tmp/far3t0n.github.io && git rm --cached society/research/*.png
2. [ ] commit deploy repo
3. [ ] verify_deploy.sh → exit 0 (png на диске, но не в git)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 06:23
