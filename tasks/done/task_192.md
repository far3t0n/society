# Task 192: deploy-commit-missing-v12585

## Цель
Deploy repo (/tmp/far3t0n.github.io) dirty после task 191: git status показывает M society/index.html, M society/js/config.js. Source repo clean (HEAD=b59a513 v12.585). verify_deploy.sh показывает 'Deploy has differences — run cp to sync'. Source→deploy cp сделан (файлы sync по diff), но deploy repo НЕ закоммичен + НЕ заpushен. Fix: cd /tmp/far3t0n.github.io && bash society/scripts/deploy_commit.sh 'society: v12.585 oneoff-scripts cleanup + sync' — commit + push deploy repo.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] TBD

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P1
## Создано: 2026-12-09 06:03
