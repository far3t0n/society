# Task 145: fix-cache-bust-sync-v12558

**Приоритет:** P1  
**Тип:** bug-fix  
**Оценка:** 1 прогон (IMPLEMENT → TEST → COMMIT)

## Проблема

После коммита v12.558 (task 144) cache-bust версия в index.html НЕ была обновлена:
- **js/config.js**: VERSION='v12.558'
- **index.html**: все 23 скрипта имеют `?v=v12.557` (СТАРАЯ)

## Симптом

Тест `cache_bust_sync_boundary.js` ПРОВАЛИВАЕТСЯ:
```
FAIL cache_bust_sync_boundary.js (3 pass, 2 fail)
```

Сuite показывает: **5176 PASS, 2 FAIL**

## Причина

В COMMIT фазе (task 144) bumper обновил config.js и architecture.md, но НЕ синхронизировал `?v=` в index.html.
bump-deploy.sh существует, но не вызывался в workflow.

## Решение

### Шаг 1: Синхронизировать index.html
Заменить все `?v=v12.557` → `?v=v12.558` (23 occurrence)

```bash
sed -i 's/?v=v12\.557/?v=v12.558/g' index.html
```

### Шаг 2: Запустить тесты
```bash
node js/tests/run-all.js
```
Ожидание: **5177 PASS, 0 FAIL**

### Шаг 3: Git commit
```bash
git add index.html
git commit -m "fix: sync cache-bust versions to v12.558"
```

### Шаг 4: Deploy
```bash
cp index.html /tmp/far3t0n.github.io/society/
```

## Критерии приёмки

- [ ] Все `?v=` в index.html == CONFIG.VERSION (v12.558)
- [ ] cache_bust_sync_boundary.js PASS
- [ ] 0 FAIL в run-all.js (5177 PASS)
- [ ] Deploy копия синхронизирована

## Repro

```bash
cd /home/u/society
grep -o "?v=v12\.[0-9]*" index.html | sort -u  # показывает v12.557
grep "VERSION" js/config.js | head -1           # показывает v12.558
node js/tests/run-all.js | tail -1              # FAIL в cache_bust_sync
```

## Связанные задачи

- **Task 140**: fix-cache-bust-sync (первый фикс, v12.554) — создал тест-защиту
- **Task 144**: audit-css-inline-styles (v12.558) — пропустил sync при bump

## Метаданные

- **Создано:** 2026-12-09 02:26 UTC
- **Автор:** Hermes Agent (RESEARCH phase)
- **Branch:** main
- **Версия:** v12.558 → v12.559 (после фикса)