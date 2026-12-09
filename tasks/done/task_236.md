# Task 236: unblock-task-179-stale-foodworkers

## Цель
Task 179 (blocked) требует computeFoodProduction() использовать state.foodWorkers, но foodWorkers УДАЛЁН из DEFAULT_STATE в task 180 (v12.579). Текущая формула state.people × eff — корректный геймдизайн (все люди работают). Unblock task 179 с reason "foodWorkers removed in task 180, formula correct" и move to done/.

## Контекст
- Task 179 основан на предположении foodWorkers = активная сущность
- Reality: foodWorkers dead code, удалён в task 180
- Текущий код js/state.js:139: `state.people * eff + stickCons * CONFIG.STICK.BONUS_FRACTION * eff`
- Это correct: все люди участвуют в производстве (геймдизайн v12.493+)

## Шаги
1. [ ] Прочитать task_179.md (blocked/)
2. [ ] Unblock task 179 с reason "foodWorkers removed in task 180, formula correct"
3. [ ] Move task_179.md из done/blocked/ в done/
4. [ ] Commit + push

## Критерии
- Task 179 unblocked + moved to done/
- Git clean
- Tests PASS

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 09:11