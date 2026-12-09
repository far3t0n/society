// v12.536 (task-100): bug-detector.js — fast smoke (< 0.1s), добавлен в suite
// EXCLUDED (не в suite): run-all.js (этот файл), test_env.js (helper), sim_env.js (helper)
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const files = ['bug-detector.js','foodcap_cache_invalidation.js', 'smoke.js','hintcap_boundary.js','sim.js','sliders.js','sliders_buttons.js','sliders_tdd.js','sliders_b27_b28.js','layout.js','tickflash.js','core_render.js','tickdelta_render.js','buttons_render.js','hint_render.js','tick_math.js','balance_render.js','stick_foodcap.js','math.js','prestige.js','game_core.js','actions.js','state_save.js','main_tickflash.js','sliders_throw.js','progress_throw.js', 'progresse_throw_boundary.js','progress_boundary.js','ui_throw.js','game_throw.js','foodcap_throw.js','fmt_ui.js','main_init.js','killdeficit.js','ui_tickdelta.js','ui_not_updating.js','tickmovement_boundary.js','fmttick_boundary.js','fmtmult_boundary.js','resetgame.js','resetgame_boundary.js','hint_branches.js','clamproles_growth_seq.js','clamproles_boundary.js','sliders_boundary.js','growth_boundary.js','donut_math.js','donutpct_boundary.js','costcurve_boundary.js','sanitize_boundary.js','tickdelta_boundary.js','foodcap_boundary.js','stick_v4_boundary.js','actions_boundary.js','hint_boundary_v12.js','nexttarget_boundary.js','main_ticklog.js','logmsg_limit.js','slider_specs_boundary.js','core_render_boundary.js','pct_boundary.js','prestige_boundary.js','main_boundary.js','reset_state.js','confirm_logic.js','setslider_boundary.js','costcurve_v2_boundary.js','sanitize_boundary_v2.js','clamproles_v2_boundary.js','foodcap_boundary_v2.js','stick_v5_boundary.js', 'computefood_boundary.js', 'sci_rate_boundary.js', 'svg_icons.js', 'snapshot_roundtrip.js', 'slider_cache_integration.js','getcachedsliderroot_boundary.js',
// v12.516 (task-088): getCachedSliderRoot direct boundary GC1-GC8
'updateui_d_boundary.js', 'snapshot_fields_boundary.js','killdeficit_v6_boundary.js','scicost_boundary.js','slider_specs_v2_boundary.js','gameflow_boundary.js','save_snapshot_roundtrip.js', 'updateui_render.js', 'equipment_boundary.js', 'stick_actions.js', 'territory_actions.js', 'regression_b1_b3.js', 'foodcap_actions.js', 'literacy_actions.js', 'actions_cost_boundary.js', 'stick_v6_boundary.js', 'stickfoodcap_boundary.js', 'sim_adequacy.js', 'prestige_sim.js', 'main_log_tick.js', 'stick_frac_people_boundary.js', 'stick_capfrac_boundary.js', 'stick_peoplefrac_cap.js','stickkill_boundary.js','tickdelta_signals.js','core_tick_delta_boundary.js','prestige_n_clamp_boundary.js','upgradebuttons_boundary.js','doPrestige_reset_contract.js','pct_formatters_boundary.js','savekey_boundary.js','science_rate_boundary.js','tickscience_edge_boundary.js','tickscience_runsci_guard_boundary.js','sci_flow_boundary.js','hint_render_live_boundary.js','slider_foodval_boundary.js','sliderfoodmax_round_boundary.js','slider_maxother_foodused_boundary.js','tickrowval_boundary.js','getlaboreff_boundary.js','freshlasttick_boundary.js','test_updateui_integration.js','formatters_signed_boundary.js','formatters_negative_boundary.js','formatters_edge_boundary.js','blnum_blsc_boundary.js','pct_edge_boundary.js','dom_smoke.js','test_gametick_save_boundary.js','donutfoodpct_boundary.js','gameflow_functions_boundary.js','config_structure_boundary.js','formatters_purity_boundary.js','fmtfloor_boundary.js','renderbuttons_foodcap_boundary.js','renderhint_idempotent_boundary.js','hintready_structure_boundary.js','integration_game_cycle.js',
'gameflow_wall_growth_boundary.js',
'gameflow_pipeline_orphans_boundary.js', // v12.354 (test-gameflow-pipeline-orphans-boundary): O1-O3 — орфан-аудит всех test-файлов
'test_corepeople_peoplefrac_boundary.js', // v12.359 (test-corepeople-peoplefrac-boundary): renderCorePeople дробный people F1-F15 (контракт v12.92 — gap: дробные people не покрыты напрямую)
'test_renderbalance_edge_boundary.js', // v12.361 (test-renderbalance-edge-boundary): renderBalance() edge-кейсы E1-E9 (NaN/Inf/overflow/fractional/guard/idempotent/purity/BALANCE_MULT)
'logmsg_render_integration.js', // v12.348 (test-logmsg-render-integration): I1-I10 logMsg→renderLog pipeline (был орфан — не подключён к files)
'logmsg_nonstring_boundary.js', // v12.373 (test-logmsg-nonstring-boundary): N1-N15 logMsg() non-string аргументы (0/null/undefined/NaN/array/object/±Inf — String coercion, не throw)
'test_scirace_edge_boundary.js', // v12.346
'test_otherslider_edge_boundary.js', // v12.351 (P3: otherSliderSpec() edge B1-B20 — maxOther 0/0.4/-10/1e6, дробные, симметрия, idempotency, purity, делегирование sliderMaxOther)
'test_gameflow_log_accum_boundary.js', // v12.386 (test-gameflow-log-accumulation-boundary): gameTick ×N — накопление log-событий через реальные тики (LOG_LIMIT, tick-префиксы, kill/growth/wall)
// v12.171 (fix-runall-orphan-tests): 4 orphan test files added (70 tests silently skipped)
'nexttarget_progress_boundary.js','snapshot_boundary.js','stickconsume_caplit_boundary.js',// v12.333 (test-flashexternals-throw-boundary): flashExternals() throw-ветки guard'ов TARGETS 2-6
'flashexternals_throw_boundary.js',// v12.294 (test-tdrowcls-edge-boundary): tdRowCls() edge-кейсы E1-E12 (все 6 cls TD_ROWS + Inf/NaN/-0/subnormal)
'tdrowcls_edge_boundary.js',
// v12.295 (test-tdrow-structure-boundary): TD_ROWS структура E1-E15 (поля cls/posOnly/barId/bar/rate)
'tdrow_structure_boundary.js',
// v12.438 (test-renderdelta-lasttick-boundary): renderTickDelta() integration boundary R1-R12 (lastTick snapshot contract)
'renderdelta_lasttick_boundary.js',
// v12.297 (test-flashexternals-idempotent): flashExternals() — idempotent ×2/×3 (pulse remove→add)
'flashexternals_idempotent.js',
// v12.309 (test-donutwoodpct-boundary): donutWoodPct() W1-W12 (clamp/guard/idempotent/integration)
'donutwoodpct_boundary.js',
// v12.298 (test-applygrowth-fractional-boundary): applyGrowth() edge-кейсы E1-E10
'applygrowth_fractional_boundary.js',
// v12.318 (test-classifyvalue-boundary): classifyValue() direct boundary B1-B16 (0 прямых тестов, только косвенно deltaCls/tdRowCls)
'classifyvalue_boundary.js',
// v12.299 (test-rendersliders-boundary): renderSliders() оркестратор E1-E10 (guard/init-branch/sync×2/idempotent)
'rendersliders_boundary.js',
// v12.305 (test-tddeltarow-boundary): tdDeltaRow() Δ-клетка D1-D13 (EPSILON-порог/noTick/posOnly/idempotent)
'tddeltarow_boundary.js',
// v12.292 (test-tickdelta-bars-sci-boundary): renderTickDeltaBars sci-ветка B11-B13
'tickdelta_bars_boundary.js',
'optimize_tickdelta_dom_cache_boundary.js',
// v12.521 (task-079): TD_DELTA_ELS кэш-контракт (tdDeltaEl/tickdelta.js — C1-C6)
'tddelta_cell_cache_boundary.js',
// v12.417 (optimize-tickcycle-dom-cache): DOM-кэш часов tick-cycle.js (cycleDomCache/getCycleEl/invalidateTickCycleCache — B1-B5/C1-C4/D1-D4/I1-I4)
'optimize_tickcycle_dom_cache_boundary.js',
// v12.308 (test-tickdelta-bars-edge-boundary): renderTickDeltaBars edge-кейсы E1-E15
'tickdelta_bars_edge_boundary.js',
// v12.172 (test-reset-wrapper-boundary): confirmReset/applyReset wrapper tests
'reset_wrapper_boundary.js',
// v12.183 (test-renderdonut-boundary): renderDonut DOM-рендер
'renderdonut_boundary.js','renderlog_boundary.js',
// v12.191 (test-unpinandsetfood-boundary): unpinAndSetFood() boundary tests
'unpinandsetfood_boundary.js',
// v12.195 (test-sliderfields-boundary): sliderFields() direct unit-coverage
'sliderfields_boundary.js',
// v12.201 (test-tickdelta-deltacell-boundary): tdDeltaCell() boundary tests
'tickdelta_deltacell_boundary.js',
// v12.202 (ui-tick-cycle-implement): часы с покраской круга — init/reset/wiring
'tick_cycle_boundary.js',
// v12.204 (refactor-slider-validation): clampRoleValue() единая точка клампа ролей
'clamprolevalue_boundary.js',
// v12.208 (test-sliderclamp-boundary): clampSliderValue() unit-тесты (пара к clamprolevalue)
'clampperslider_boundary.js',
// v12.209 (test-prestige-logmsg): doPrestige → logMsg — текст «Дерево переродилось» + [tick]-префикс
'prestige_logmsg_boundary.js',
// v12.211 (refactor-setslider-split): извлечённые хелперы setSlider — isPinned/setFoodSlider/setRoleSlider
'setslider_split_boundary.js',
// v12.214 (test-syncslider-boundary): syncSlider(w, val, max, pinnedMark) — прямые boundary-тесты S1-S6
'syncslider_boundary.js',
// v12.212 (test-rendercoremeta-boundary): renderCoreMeta() — оркестратор tick+version
'rendercoremeta_boundary.js',
// v12.213 (test-foodval-boundary): foodVal() direct unit-coverage (round-контракт v12.203)
'foodval_boundary.js',
// v12.215 (test-renderbuttons-direct-boundary): renderButtons() — прямые unit-тесты (disabled/maxed/foodCap)
'renderbuttons_boundary.js',
// v12.218 (test-formatters-config-driven-boundary): форматтеры читают CONFIG.UI (DECIMALS_*/EPSILON), не хардкодят
'formatters_config_boundary.js',
// v12.219 (test-sliderrowhtml-boundary): sliderRowHtml(w) — прямые unit-тесты W1-W8 (label/pin/throw/idempotent)
'sliderrowhtml_boundary.js',
// v12.220 (test-renderbalance-max-boundary): renderBalance() — оркестратор max-масштаба (BALANCE_MULT/produced/guard-1)
'renderbalance_max_boundary.js',
// v12.221 (test-hint-functions-boundary): hintMaxedAll/hintReady/hintCapReached — прямые unit-тесты B1-B10
'hint_functions_boundary.js',
// v12.222 (test-distributep-kill-boundary): distributeKill() edge-случаи D1-D10
'test_distributep_kill_boundary.js',
// v12.223 (test-splitrestlabor-boundary): splitRestLabor() — прямые unit-тесты S1-S8
'splitrestlabor_boundary.js',
// v12.224 (test-gameflow-pipeline-boundary): gameTick-пайплайн — applyGrowth/killDeficit/tickScience edge-случаи
'gameflow_pipeline_boundary.js',
// v12.402 (test-rowval-defaults-boundary): ROW_VAL_DEFAULTS структура S1-S9 (v12.389 refactor-rowval-map)
'rowval_defaults_boundary.js',
// v12.422 (test-rowval-unknown-fallback): rowVal() fallback-ветка unknown row.id F1-F10
'rowval_unknown_fallback_boundary.js',
// v12.225 (test-tickdelta-panel-boundary): renderTickDeltaPanel() + inline rowCls — прямые boundary-тесты P1-P7
'tickdelta_panel_boundary.js','syncsliderval_boundary.js',
// v12.227 (test-tiddeltaids-boundary): tdDeltaIds() — прямые unit-тесты B1-B10 (единая точка Δ-id, CODING_RULES 3)
'tiddeltaids_boundary.js',
// v12.228 (test-donutels-boundary): donutEls() — прямой unit-coverage guard-хелпера renderDonut E1-E7
'donutels_boundary.js',
// v12.229 (test-initsliders-direct-boundary): initSliders() — прямые unit-тесты I1-I8
'initSliders_boundary.js',
// v12.235 (test-syncsliderbtns-boundary): syncSliderBtns() — прямые boundary-тесты behavioral-контракта B1-B13
'syncsliderbtns_boundary.js',
// v12.231 (test-computefood-direct-boundary): computeFood() — прямые unit-тесты F1-F12
'computefood_direct_boundary.js','computefood_consistency_boundary.js','computefood_integration_boundary.js',
// v12.230 (test-resetgame-integration-boundary): resetGame() пайплайн I1-I11 (confirm→applyReset→destroySliders→updateUI)
'resetgame_integration_boundary.js',
// v12.234 (test-sliderlabel-btn-boundary): sliderLabelEl/sliderBtnEl happy-path + idempotency B1-B11
'sliderlabelbtn_boundary.js','tickflash_cycle_integration.js',
// v12.237 (test-render-tickdelta-contract): renderTickDelta() orchestration — stalled DOM-контракт + lastTick=snapshot
'test_render_tickdelta_contract.js',
// v12.238 (test-gameflow-orchestration-boundary): gameTick/tickFood/tickScience/clampRoles integration G1-G5/T1-T4/S1-S5/C1-C5/P1-P3/I1-I3
'gameflow_orchestration_boundary.js',
// v12.480 (test-gametick-orchestration-boundary): gameTick() orchestration GT1-GT12 (tick increment, порядок, save/UI/flash, noTick, lastTick, idempotent)
'gametick_orchestration_boundary.js',
// v12.239 (test-bindsliderlisteners-boundary): bindSliderListeners() happy-path B1-B12 (pin/input/up/dn clicks)
'bindsliderlisteners_boundary.js',
// v12.240 (test-labortotal-boundary): laborTotal() direct unit boundary B1-B12 (0 direct-покрытия до этой таски)
'labortotal_boundary.js',
// v12.241 (test-donut-gradient-boundary): donutGradient() — прямые boundary-тесты G1-G12 (edge: 0/100/wood=0/overflow/full-circle)
'donut_gradient_boundary.js',
// v12.242 (test-confirm-boundary): confirmAction + resetConfirmText — расширенные boundary-тесты C1-C9 (confirm=false/empty/unicode/idempotent/integration)
'confirm_boundary.js','logmsg_edge_boundary.js','sanitizestate_boundary.js',
// v12.245 (test-savekey-usage-boundary): SAVE_KEY() usage-contract — save↔load round-trip через единую точку ключа (S1-S10)
'savekey_usage_boundary.js',
// v12.253 (test-loadstate-boundary): loadState() edge-случаи L1-L10 (empty/corrupted/partial/extra/NaN/null/negative/idempotent/roundtrip)
'loadstate_boundary.js',
// v12.513 (task 066): integration-тесты save → corrupt → load → recovery (C1-C10: truncated/null/array/partial/extra/non-numeric/negative/zero/empty/large)
'save_load_corrupted_integration.js',
// v12.256 (test-territory-cap-integration): territory → cap → food → growth chain TC1-TC12
'territory_cap_integration.js',
// v12.246 (test-progresslabel-boundary): renderProgress() label-логика — B1-B10 (next/null/idempotent/throw)
'progresslabel_boundary.js',
// v12.379 (test-progress-almost-edge-boundary): renderProgress() ALMOST_PCT граница + color E1-E15
'progress_almost_edge_boundary.js',
// v12.247 (test-logmsg-content-boundary): logMsg() — [tick]-префикс + 7 prod-текстов сообщений (C1-C7)
'logmsg_content_boundary.js',
// v12.306 (test-logmsg-tick-boundary): logMsg() [tick]-префикс при динамическом tick (T1-T5)
'logmsg_tick_boundary.js',
// v12.314 (test-log-external-mutation-boundary): log-модуль state.js — внешние мутации массива log E1-E14
'log_external_mutation_boundary.js',
// v12.248 (test-freshlasttick-keys-boundary): freshLastTick() — структура ключей/порядок (K1-K6)
'freshlasttick_keys_boundary.js',
// v12.249 (test-tdrows-ctx-boundary): tdDeltaRows() ctx-контракт K1-K8 — прямые unit-тесты
'tdrows_ctx_boundary.js',
// v12.255 (test-gameflow-killgrowth-chain-boundary): gameTick-пайплайн killDeficit → applyGrowth chain
'gameflow_killgrowth_chain_boundary.js',
// v12.258 (test-distributekill-boundary): distributeKill() прямые unit-тесты D1-D12 (0 isolated coverage)
'distributekill_boundary.js',
// v12.262 (test-tickflash-orchestration-boundary): tickFlash() оркестрация 4 подфункций T1-T6 (side-effects + throw-guard)
'tickflash_orchestration_boundary.js',
// v12.264 (test-tickcycle-functions-boundary): initTickCycle/resetTickCycle direct boundary T1-T16
'tickcycle_functions_boundary.js',
// v12.266 (test-tickflash-bar-boundary): flashTickBar() direct unit-покрытие B1-B8 (0 direct до этой таски)
'tickflashbar_boundary.js',
// v12.267 (test-growthpertick-edge-boundary): growthPerTick() edge E1-E12
'growthpertick_edge_boundary.js', 'config_constants_boundary.js',
// v12.334 (test-growthpertick-identity): growthPerTick() identity-тесты G1-G12 (formula/identity/purity/monotonicity)
'growthpertick_identity.js',
// v12.479 (test-growthpertext-boundary): growthPerTick() G1-G10 boundary (0/malый/net±cap/NaN/отриц/idempotent/purity)
'growthpertext_boundary.js',
// v12.278 (test-scicelpercap-boundary): CONFIG.SCI.PER_CAP edge-случаи B1-B12
'scicelpercap_boundary.js',
// v12.271 (test-coreels-cache-boundary): coreEls() ленивый кэш — E1-E10 (cache lifecycle/throw/stability)
'coreels_cache_boundary.js',
// v12.273 (test-pinfood-boundary): pinFood() direct boundary B1-B8 (0 direct unit-покрытия)
'pinfood_boundary.js',
// v12.274 (test-renderupgradebtn-boundary): renderUpgradeBtn() прямые unit-тесты R1-R6
'renderupgradebtn_boundary.js',
// v12.275 (bug-slider-sum-exceed-labor): regression T1-T8 — sum<=labor invariant при people=120 (task-repro)
'slider_sum_boundary.js',
// v12.277 (bug-slider-sum-exceed-labor): regression T1-T6 — food.max=labor при cap<labor (B27)
'slider_sum_caplabor_boundary.js',
// v12.370 (refactor-icons-dead-code-module): icons_boundary.js удалён (js/icons.js — мёртвый модуль удалён)
// v12.282 (test-foodcapslots-boundary): foodCapSlots() прямые unit-тесты F1-F12
'foodcapslots_boundary.js','territorycap_boundary.js',
// v12.284 (test-computefood-capwall-boundary): computeFood() cap-wall интеграция W1-W10
'computefood_capwall_boundary.js',
// v12.287 (test-tickmovement-stall-boundary): tickMovement() edge E1-E12 (Inf/NaN/-0/subnormal/monotonicity)
  'tickmovement_stall_boundary.js', // v12.287
  'resetlog_boundary.js', // v12.304: resetState log=[] + doPrestige log-перезатирание
  // v12.288 (test-slidermaxother-edge-boundary): sliderMaxOther() edge-случаи E1-E12
  'slidermaxother_edge_boundary.js',
  // v12.290 (test-pulse-guard): pulse() throw-ветка + happy-path (CODING_RULES 12)
  'test_pulse_guard.js',
  // v12.289 (test-sliderfields-edge-boundary): sliderFields() edge-случаи E1-E12
  'sliderfields_edge_boundary.js',
  // v12.300 (test-upgrades-structure-boundary): UPGRADES структура таблицы S1-S12
  'upgrades_structure_boundary.js',
  // v12.301 (test-sliders-lifecycle-boundary): sliderEls/invalidateSliderEls/destroySliders/syncSliderMaxVals lifecycle L1-L10
  'sliders_lifecycle_boundary.js',
  // v12.302 (test-formatters-set-dom-boundary): set() edge-кейсы E1-E12 (пустая строка/undefined/null/number/boolean/object/array/NaN/idempotent/перезапись/emoji)
  'set_edge_boundary.js',
  // v12.307 (test-nexttarget-buy-identity): nextTarget() buy-поле — ссылки на buy-функции (stable references)
  'nexttarget_buy_identity.js',
  // v12.382 (test-nexttarget-tiebreak-boundary): nextTarget() tie-breaking — equal-cost sinks, stable sort (push order lit→yld→terr)
  'nexttarget_tiebreak_boundary.js',
  // v12.466 (test-nexttarget-return-contract-boundary): nextTarget() return-контракт — точные имена/свежесть объекта/структура 4 поля/purity/science-независимость
  'test_nexttarget_return_contract_boundary.js',
  // v12.310 (test-deltacls-boundary): deltaCls() dedicated boundary D1-D15 (0 dedicated-файла до этой таски)
  'deltacls_boundary.js',
  // v12.311 (test-tickflash-guard-boundary): tickFlash() guard resetTickCycle + gameTick без tick-cycle.js (T1-T8)
  'tickflash_guard_boundary.js',
  // v12.313 (test-markmaxed-boundary): markMaxed() M1-M9 (disabled/text/throw×2/idempotent/custom/mutation/integration)
// v12.315 (test-tickflash-rapid-restart-boundary): tickFlash() rapid-fire scenarios R1-R7 (reflow-restart ×5+ вызовов)
  // v12.319 (test-tickmovement-boundary): tickMovement(net, d) B1-B14 (0 direct-покрытия) — дубль v12.372 убран (был в строке 8 и здесь)
'tickflash_rapid_restart_boundary.js',
// v12.315 (test-blscale-blnums-boundary): blScale/blNums direct boundary S1-S8/N1-N8 (прямые тесты, не через renderBalance)
'blscale_blnums_boundary.js',
// v12.323 (test-workrow-structure-boundary): WORKERS и WORKER_ROW прямые unit-тесты W1-W11
'workrow_structure_boundary.js',
// v12.321 (test-stick-v7-boundary): stickProduction/stickConsumption/stickBonusLabor edge cases E1-E25 (дробные/overflow/NaN/monotonicity/purity)
'stick_v7_boundary.js',
// v12.390 (test-stick-functions-direct-boundary): Прямые boundary-тесты для функций stick.js
'stick_direct_boundary.js',
// v12.324 (test-state-structure-keys-boundary): структура DEFAULT_STATE/state K1-K10 (0 прямых тестов было)
'state_structure_keys_boundary.js',
// v12.325 (test-coreels-boundary): coreEls() direct boundary B1-B11 (структура/throw-ветки/idempotent)
'coreels_boundary.js',
// v12.328 (test-resetstate-preserve-boundary): resetState(preservePrestige) — прямые boundary-тесты R1-R10 (prestige preserve/reset, idempotent, DEFAULT immutability)
'resetstate_preserve_boundary.js',
// v12.329 (test-expandterritory-side-effects-boundary): expandTerritory side-effect-контракт T1-T14 (payScience saveState/updateUI, no-op early-return, save round-trip)
'expandterritory_side_effects_boundary.js',
// v12.377 (test-expandterritory-buyyield-edge-boundary): expandTerritory/buyYield edge-кейсы E1-E20 (sci<cost, level=MAX-1, level=MAX, log-контракт, idempotent, NaN-контракт)
'expandterritory_buyyield_edge_boundary.js',
// v12.627 (task 323): test_infinity_inputs — buy-функции с science=Infinity/NaN (buyYield/expandTerritory/buyLiteracy, NaN propagation)
'test_infinity_inputs.js',
'hint_ready_contract_boundary.js',
// v12.415 (test-hint-display-contract-boundary): renderHint() display-контракт D1-D8 (ветка display='none' не покрыта: все hint-тесты проверяют только 'block'; D4 — FACT: '' недостижим, все 3 ветки возвращают непустые строки)
'hint_display_contract_boundary.js',
// v12.395 (test-hint-structure-boundary): hint.js структура модуля S1-S12 (exports/функции/чистота/idempotent/fmtFloor)
'hint_structure_boundary.js',


  'markmaxed_boundary.js',
// v12.330 (test-logmsg-dynamic-tick-orphan): logMsg() [tick]-префикс при динамическом tick G1-G10 — орфан-тест v12.322 подключён к suite (16 tests silently skipped)
'logmsg_dynamic_tick_boundary.js',
// v12.331 (test-tickdelta-render-integration-boundary): renderTickDelta() интеграционный pipeline R1-R12 (tdDeltaRows/tickMovement/renderTickDeltaPanel/snapshot/stalled/дробные)
'renderdelta_integration_boundary.js',
// v12.344 (test-payscience-boundary): payScience() edge/boundary B1-B20 (cost=0/негативный/дробный/Inf/NaN, apply-callback side-effects, idempotent)
'payscience_boundary.js',
// v12.355 (test-rendercorescience-boundary): renderCoreScience() S1-S14 — дробный сток fmtTick (0.49→"0.49"), boundary 0/cелое/NaN/Inf/-0, EPS-порог, idempotent, throw-guard, purity
'rendercorescience_boundary.js','coretick_boundary.js','stickcons_passthrough_boundary.js',
// v12.357 (test-isPinned-boundary): isPinned() B1-B14 (0 isolated unit-тестов, только 4 inline-checks в setslider_split_boundary I1-I4)
'isPinned_boundary.js',
// v12.360 (test-setroleslider-edge-boundary): setRoleSlider() E1-E15 — 0 direct unit-тестов (только косвенно setSlider dispatch R1-R7): value=0/>labor/negative/дробные, pinned/not-pinned, симметрия wood/sci
'test_setroleslider_edge_boundary.js','sanitize_minuszero_boundary.js','saveload_roundtrip_boundary.js',
// v12.372 (test-runall-manifest-boundary): мета-контракт манифеста M0-M5 (орфаны/битые пути/дубли/EXCLUDED/только .js)
'runall_manifest_boundary.js',
// v12.458 (test-runall-manifest-completeness-boundary): полнота manifest-а C1-C20 (EXCLUDED-existence/documentation, точное соответствие files[] ↔ disk, стабильность ×3, completeness)
'runall_manifest_completeness_boundary.js',
// v12.373 (test-settitle-boundary): setTitle() T1-T10 (document.title, special chars, idempotent, purity)
'settitle_boundary.js',
// v12.374 (test-config-structure-boundary): CONFIG structure tests (C1-C15: top-level keys, FOOD/SCI/LIT/TERR/YLD/STICK/SLIDER/PRESTIGE/UI validation, VERSION/SAVE_KEY consistency)
'test_config_structure.js',
// v12.380 (test-confirm-nonstring-boundary): confirmAction() не-строковые аргументы N1-N13 (null/undefined/0/NaN/true/false/123/[]/{} — 1:1 проброс в confirm, return-through, purity)
'confirm_nonstring_boundary.js',
// v12.384 (test-invalidatecoreels-boundary): invalidateCoreEls() I1-I7 (cache clear/no-op/idempotent/throw-guard/integration)
'invalidatecoreels_boundary.js',
// v12.393 (test-tickdelta-bars-branch-boundary): renderTickDeltaBars() веточное покрытие G1-G21 (net-ветка growthShare=EPS, branch val prod/cons/generic, flowShare-guard, independence, purity)
'tickdelta_bars_branch_boundary.js',
// v12.396 (test-rendercoresources-boundary): renderCoreResources() оркестратор O1-O12 (делегирование 3 подфункций, noTick-проброс в renderCoreMeta v12.150, food-игнор, idempotent, purity, throw-paths)
'rendercoresources_boundary.js',
// v12.401 (test-formatters-getcachedel-boundary): getCachedEl() + domCache + invalidateDomCache B1-B5/C1-C5/D1-D4/E1-E3 (0 прямых тестов, gap v12.400 DOM-кэш)
'test_formatters_getcachedel_boundary.js',
// v12.408 (test-state-module-structure-boundary): структура модуля state.js S1-S12 (exports/чистота/idempotent/isolation/smoke)
'test_state_module_structure_boundary.js',
// v12.410 (test-main-dom-cache-structure-boundary): main.js DOM-кэш C1-C5/I1-I4/P1-P5/E1-E3 (mainDomCache/getCachedMainEl/invalidateMainDomCache/pulseId — 0 прямых тестов, gap v12.404/405/407)
'main_dom_cache_structure_boundary.js',
'test_fe_tick_targets_structure.js',
// v12.414 (test-formatters-functions-boundary): fmtTick/fmtSigned/fmtMult/fmtNet/fmtFloor — единый edge-набор (F1-F12/S1-S8/M1-M8/N1-N7/FL1-FL9)
'test_fmt_functions_boundary.js',
// v12.437 (test-territorycost-boundary): territoryCost() (js/territory.js:5) TC1-TC10 — прямые boundary-тесты обёртки (0 dedicated: gap scicost_boundary S9b — только finite(MAX-1))
'territorycost_boundary.js',
// v12.439 (test-hint-subfunctions-boundary): hintMaxedAll/hintCapReached edge cases H1-H15 (fmtFloor fractional/0/1e6, purity, idempotent)
'hint_subfunctions_boundary.js',
// v12.441 (optimize-core-resources-dom-cache): CORE_ELS кэш core-узлов B1-B6/C1-C2/D1-D3 (кэш-контракт, структура, invalidate)
'optimize_core_dom_cache_boundary.js',
// v12.442 (test-rendercoreversion-boundary): renderCoreVersion() + setTitle() B1-B10 (0 прямых unit-тестов, gap: setTitle/точный текст/#version/idempotent/purity)
'rendercoreversion_boundary.js',
// v12.443 (test-buttonsdomcache-boundary): buttonsDomCache кэш js/buttons.js B1-E12 (0 dedicated unit-тестов, gap: кэш-контракт/null-кэш/populate ×6/invalidate)
'buttonsdomcache_boundary.js',
// v12.449 (test-renderupgradebtn-integration-boundary): renderUpgradeBtn() integration I1-I12 (gap: maxed→markMaxed/non-maxed disabled/throw-cache/invalidate-repopulate)
'renderupgradebtn_integration_boundary.js',
// v12.444 (optimize-ui-dom-cache): UI_CACHE кэш ui.js B1-E5 (renderBalance/renderLog/donutEls — 5 getElementById ×тик → uiEl ×1 на id)
'uidomcache_boundary.js',
'uidomcache_lifecycle_boundary.js',
// v12.445 (optimize-sliders-root-cache): SLIDER_ROOT_CACHE кэш sliders.js SR1-SR8 (renderSliders — 2 getElementById ×тик → getCachedSliderRoot ×1, throw-guard 1:1)
'sliderrootcache_boundary.js',
// v12.446 (test-resetstate-lasttick-boundary): resetState() → lastTick сброс R1-R8 (контракт v12.72 bug-lasttick-reset; gap: resetLastTick покрыт ПРЯМО, resetState lastTick — 0 проверок)
'resetstate_lasttick_boundary.js',
// v12.448 (test-blnums-max-boundary): blNums() max-параметр M1-M15 (0 прямых тестов на max: 0/дробные/Inf/NaN/отрицательные/структура 3-span)
'test_blnums_max_boundary.js',
// v12.450 (test-territorycapslots-boundary): territoryCapSlots() T1-T15 (0 прямых unit-тестов, только transitively через foodCapSlots F7/F8)
'territorycapslots_boundary.js',
// v12.463 (test-snapshot-lasttick-boundary): snapshot(food) контракт S1-S15 (структура/порядок ключей/netSurplus/idempotent/purity/edge)
'snapshot_lasttick_boundary.js',
// v12.467 (test-hintready-nonstring-boundary): hintReady() не-объектные аргументы N1-N15 (число/boolean/строка/{} → .name === undefined → '💡 undefined ...'; extra fields игнор; idempotent ×3; purity)
'hintready_nonstring_boundary.js',
// v12.468 (test-gametick-runsci-save-boundary): gameTick → saveState содержит НАКОПЛЕННЫЙ runSci R1-R6 (gross science за run; prestige-множитель; wall; round-trip точный)
'test_gametick_runsci_save_boundary.js',
// v12.469 (test-getcachedbarel-boundary): getCachedBarEl() + barDomCache + invalidateTickDeltaBarsCache C1-C14 (0 прямых unit-тестов, gap v12.416 DOM-кэш tickdelta)
'getcachedbarel_boundary.js','renderhint_branch_gate_boundary.js','clampprestige_boundary.js',
// v12.486 (task 025): CONFIG.TICK_CYCLE.DASH_LEN — единая точка магического числа 565 (T1-T8)
'tickcycle-dashlen-config-boundary.js',
// v12.478 (test-tdrows-table-boundary): TD_ROWS таблица-контракт T1-T11 (порядок↔id↔Δ-id 1:1, bar/signed/posOnly/rate согласованность)
'tdrows_table_boundary.js',
// v12.494 (test-applygrowth-cap-check-boundary): applyGrowth cap-check C1-C18 — cap не превышается, growth до cap, territory/yield → cap растёт
'applygrowth_cap_check_boundary.js',
// v12.96 (task 028): deltaObject(s, lt) — чистая функция Δ-объекта (T1-T6: identical/positive/negative/zero/no-mutate/float)
'delta_object_boundary.js',
// v12.504 (task 035, шаг 1/5): computeFoodConsumption/computeFoodProduction — прямые unit-тесты (CPC1-4, CPP1-6)
'computefood_consumption_production_boundary.js',
// v12.508 (task 045): renderCorePeople labor-days = p×eff + stickBonusLabor (A-D: bonus/no-bonus/eff/cap-wall)
'labor_days_stickbonus_boundary.js',
'woodworkersmax_boundary.js',
'ensuresliderroot_boundary.js',
'foodlabor_compute_boundary.js',
// v12.531 (task 095): tickdelta_cache_integration — TD_DELTA_ELS кэш в полной сцене renderTickDelta (I1-I6)
'tickdelta_cache_integration.js',
// v12.543 (task 114): config_validation_boundary — CONFIG константы boundary (T1-T5: VERSION/TICK_MS/TICK_CYCLE/UI/numeric validation)
'config_validation_boundary.js',
// v12.544 (task 116): test-buildupgradebtnhtml-boundary — unit-тесты buildUpgradeBtnHtml (A1-F2: cache/throw/invalidation/purity)
'test_buildupgradebtnhtml_boundary.js',
// v12.545 (task 117): test-applyupgradebtnstate-boundary — unit-тесты applyUpgradeBtnState (A1-A7: maxed/non-maxed/disabled/cost-edge/throw)
'test_applyupgradebtnstate_boundary.js',
// v12.546 (task 118): test-tickdelta-cache-selectors-boundary — unit-тесты tdRowEl + tickPanelEl (T1-T6, P1-P5: cache hit/miss/null/invalidation/multi-key)
'test_tickdelta_cache_selectors_boundary.js',
'test_tickdelta_perf.js',
// v12.555 (task 258): test-tickdelta-sci-row-boundary + people-row — TD_ROWS sci (rate) и people строки
'tickdelta_sci_row_boundary.js','tickdelta_people_row_boundary.js',
// v12.547 (task 119): test-hintel-boundary — unit-тесты hintEl (H1-H6: cache hit/miss/throw/invalidation/multi-key)
'test_hintel_boundary.js',
// v12.549 (task 126): test-fmttick-subfuncs-direct — direct unit-тесты подфункций fmtTick (F1-F10: 29 assertions)
'test_fmttick_subfuncs_boundary.js',
// v12.554 (task 140): cache-bust sync — все ?v= в index.html == CONFIG.VERSION
'cache_bust_sync_boundary.js',
// v12.556 (task 142 fix): benchmark gameTick() — perf-мониторинг (0.026ms/tick), не correctness-тест
'benchmark_gametick.js',
// v12.557 (task 143): computeFood() edge-кейсы — p=0/Infinity/NaN/отрицательные/overflow
'computefood_edge_cases.js',
// v12.563 (task 149): test-flashTickPanelHelpers — прямые unit-тесты flashTickPanelRows/flashTickPanelDeltas (R1-R3/D1-D4: pulse/cache/throw/idempotent)
'test_flash_tickpanel_helpers.js',
  'test_task_manager_add_task.js',
// v12.565 (task 243): test-resetCycle-helpers — прямые unit-тесты resetCycleAnim/resetCycleStyle (A1-A6/S1-S6/I1-I2)
'test_resetCycle_helpers.js',
// v12.608 (task 249): test_save_load_integration — E2E save→load cycle (C1-C10: normal/corrupted/partial/extra/NaN/negative/idempotent/empty)
'test_save_load_integration.js',
// v12.611 (task 251): test_clamproles_integration — clampRoles() integration: gameTick×100 + sliders → roles <= people (C1-C10)
'test_clamproles_integration.js',
// v12.612 (task 255): test_scale_roles_down — scaleRolesDown: proportional scaling, edge cases, clampRoles integration
'test_scale_roles_down.js',
// v12.610 (task 254): test_gamejs_purity — gameTick() purity boundary (GT-P1..P6: state-only mutation, API keys, log format, lastTick shape)
'test_gamejs_purity.js',
// v12.611 (task 265): test-slider-input-lifecycle — slider event listener lifecycle, destroy cleanup, handler recreation
'test-slider-input-lifecycle.js',
// v12.618 (task 266): tickdelta_core_coverage_boundary — прямые тесты tickMovement + tdRowCls edge cases
'tickdelta_core_coverage_boundary.js',
// v12.620 (task 270): test-slidercache-direct-boundary — прямые unit-тесты slider-cache.js SC1-SC15
'test-slidercache-direct-boundary.js',
// v12.621 (task 271): test-tickcycle-direct-boundary — прямые unit-тесты tick-cycle.js TC1-TC16
'test-tickcycle-direct-boundary.js',
// v12.622 (task 291): test_bindWorkerSlider — прямые unit-тесты bindWorkerSlider D1-D13
'test_bindWorkerSlider.js',
// v12.631 (task 335): actions_negative_people — clampRoles/killDeficit при people<0
'actions_negative_people.js',
// v12.631 (task 336): fractional_inputs — buy-functions с fractional inputs (science=1.5, level=0.5)
'fractional_inputs.js',
// v12.632 (task 337): extreme_values_fuzz — extreme boundaries (people=1, science=1e308, tick=1e9)
'extreme_values_fuzz.js',
// v12.633 (task 338): sanitize_all_fields_negative — comprehensive sanitizeState (все 10 полей)
'sanitize_all_fields_negative.js',
];
let pass = 0, fail = 0, failedFiles = [];

for (const f of files) {
    let out = '';
    try {
        out = execFileSync(process.execPath, [path.join(__dirname, f)], { encoding: 'utf8' });
    } catch (e) {
        out = (e.stdout || '') + (e.stderr || '');
        failedFiles.push(f);
        console.log('FAIL  ' + f + ' (non-zero exit)');
    }
    const p = (out.match(/^PASS/gm) || []).length;
    const fl = (out.match(/^FAIL/gm) || []).length;
    pass += p; fail += fl;
    console.log((fl ? 'FAIL' : 'PASS') + '  ' + f + '  (' + p + ' pass, ' + fl + ' fail)');
}

console.log('---');
console.log(pass + ' PASS, ' + fail + ' FAIL' + (failedFiles.length ? '  [вышли с ошибкой: ' + failedFiles.join(', ') + ']' : ''));
process.exit(fail || failedFiles.length ? 1 : 0);
