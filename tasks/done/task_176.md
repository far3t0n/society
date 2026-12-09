# Task 176: deploy-repo-push-to-origin

## Цель
Deploy repo (/tmp/far3t0n.github.io) origin/main отстал от локального HEAD. GitHub Pages servит старую версию. Нужно: синхронизировать deploy repo с origin/main и убедиться что GitHub Pages обновился.

## Контекст
- Файлы: /tmp/far3t0n.github.io/society/
- Баг/фича: deploy repo отстал от origin/main, Pages servит старую версию

## Шаги
1. [x] Проверить git status и git log в /tmp/far3t0n.github.io/society/
2. [x] Выполнить git push origin main
3. [x] Запустить scripts/deploy_commit.sh
4. [x] Проверить через browser что GitHub Pages servит v12.577

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done
## Приоритет: P1
## Статус: done (2026-12-09)
## Создано: 2026-12-09 04:50