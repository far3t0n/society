# Task 162: docs-changelog-missing-versions

**Priority:** P2  
**Status:** pending

## Description

architecture.md "История версионирования" содержит только 24 записи (v12.515-v12.571), но git log показывает 545 уникальных версий v12.x. 

Пропущены версии между v12.517 и v12.528, v12.532 и v12.536, v12.559 и v12.561, а также все версии < v12.515.

Задача: добавить недостающие версии в changelog на основе git log, сгруппировав по логическим блокам (не все 545 записей, а только ключевые milestone).

## Steps

1. Извлечь все уникальные версии из git log: `git log --format="%s" | grep -oP 'v12\.\d+' | sort -t. -k2 -n | uniq`
2. Определить ключевые milestone (каждая 10-я версия + все с task-номерами)
3. Добавить в architecture.md секцию "История версионирования"
4. Обновить footer: версия remains v12.571 (только documentation update)

## Acceptance Criteria

- Все версии из git log v12.515+ задокументированы (или сгруппированы)
- Footer синхронизирован с config.js VERSION
- Все тесты PASS (node js/tests/run-all.js)
- Git commit + push

## Notes

Это documentation task, не требующая изменения кода. Focus: полнота истории версий.
