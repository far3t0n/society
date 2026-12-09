# Task 106: fix-testenv-double-load-foodcap

## Цель
test_env.js грузит foodcap.js и territory.js ДВАЖДЫ: они уже в FILES (base), но 15 тестов передают их снова в extraFiles. Это блокирует modern JS (let/const → SyntaxError при double declaration). Root-cause для task_099 (var→let).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить: можно ли убрать foodcap.js/territory.js из extraFiles в 15 тестах (они уже в FILES base)
2. [ ] Альтернатива: в makeEnv() дедуплицировать extraFiles (skip если уже в FILES)
3. [ ] Запустить node js/tests/run-all.js → ALL PASS
4. [ ] После фикса: foodcap.js var→let станет возможен (открыть task_099 снова)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 00:24
