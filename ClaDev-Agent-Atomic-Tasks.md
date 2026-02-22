# ClaDev Agent PRD Atomic Task List

Source: `ClaDev-Agent-PRD.md` (2026-02-22)

This backlog is ordered by PRD Section 17 milestones and decomposed into atomic, commit-sized engineering tasks. Each task maps to `FR-*` requirements and at least one observable validation target (`SAT-*`, event/state catalog, or required artifact template).

## Milestone 1: Schema, Token Logging, Workspace Scaffolding

### T001 - Scaffold required workspace directories and seed files
- Linked IDs: FR-D-001, FR-L-001, FR-O-001, Template 25.3-25.6
- Scope: create `docs/`, `meta/`, `logs/`, `pipeline/`, `src/`, `tests/`; seed `meta/progress.md`, `logs/token-usage.jsonl`
- Files (write): `docs/.gitkeep`, `meta/progress.md`, `logs/token-usage.jsonl`, `pipeline/.gitkeep`, `src/.gitkeep`, `tests/.gitkeep`
- Dependencies: none
- Risk: low
- Validation: directory/file existence check; initial parser smoke test
- Expected artifacts: scaffolded workspace and baseline progress ledger

### T002 - Define central pipeline config schema
- Linked IDs: FR-O-001, FR-A-001, FR-A-002, FR-J-004, 24.1-24.6
- Scope: Zod schema for role map, triggers, limits, batching, validation, lessons policy, banned models
- Files (write): `src/config/schema.ts`, `tests/config/schema.test.ts`
- Dependencies: T001
- Risk: medium
- Validation: unit tests for valid/invalid config payloads
- Expected artifacts: typed config contract

### T003 - Add startup config loader with fail-fast validation
- Linked IDs: FR-O-001, FR-A-001
- Scope: load config, validate, emit effective config snapshot at run start
- Files (read): `src/config/schema.ts`; (write): `src/config/loadConfig.ts`, `src/runtime/bootstrap.ts`
- Dependencies: T002
- Risk: medium
- Validation: unit tests for startup fail/pass behavior
- Expected artifacts: validated runtime config bootstrap

### T004 - Implement model/role guardrails and banned model blocker
- Linked IDs: FR-A-001, FR-A-002, 24.6
- Scope: enforce role-model binding, reasoning tier checks, and `claude-haiku-*` rejection
- Files (write): `src/agents/registry.ts`, `tests/agents/registry.test.ts`
- Dependencies: T003
- Risk: medium
- Validation: role lookup tests and banned-model rejection tests
- Expected artifacts: runtime dispatch guardrails

### T005 - Define Event payload schema and enum catalog
- Linked IDs: 26.1-26.4, FR-B-002, FR-B-003
- Scope: formalize phase states, task states, router events, and event payload fields
- Files (write): `src/contracts/eventCatalog.ts`, `src/contracts/eventSchema.ts`, `tests/contracts/eventSchema.test.ts`
- Dependencies: T002
- Risk: low
- Validation: enum + payload schema tests
- Expected artifacts: canonical event/state contracts

### T006 - Implement TokenUsage schema and JSONL append utility
- Linked IDs: FR-J-001, 12.1, 12.2, Template 25.6
- Scope: validate and append per-invocation token log records
- Files (write): `src/contracts/tokenUsage.ts`, `src/logging/tokenUsageLogger.ts`, `tests/logging/tokenUsageLogger.test.ts`
- Dependencies: T001, T002
- Risk: low
- Validation: JSONL append + schema validation tests
- Expected artifacts: `logs/token-usage.jsonl` writer

### T007 - Add invocation wrapper that always logs token usage
- Linked IDs: FR-J-001, FR-A-002
- Scope: wrap all agent calls with timing/token metadata logging
- Files (write): `src/agents/invokeAgent.ts`, `tests/agents/invokeAgent.test.ts`
- Dependencies: T006
- Risk: medium
- Validation: integration test verifies one log entry per invocation
- Expected artifacts: enforced token accounting

### T008 - Define TaskSchema and TaskListSchema parser
- Linked IDs: FR-E-001, 12.1, 12.2, Template 25.1
- Scope: parse markdown task blocks to schema-valid objects with strict enums/IDs
- Files (write): `src/contracts/taskSchema.ts`, `src/parsers/tasksParser.ts`, `tests/parsers/tasksParser.test.ts`
- Dependencies: T002
- Risk: medium
- Validation: parsing tests with malformed/missing fields
- Expected artifacts: schema-backed task ingestion

### T009 - Define BatchResult, ReviewDecision, InfSec, Escalation schemas
- Linked IDs: FR-F-002, FR-H-001, FR-H-002, FR-I-003, FR-K-001, 12.1
- Scope: create and export all structured inter-agent schemas
- Files (write): `src/contracts/batchResult.ts`, `src/contracts/reviewDecision.ts`, `src/contracts/infosecDecision.ts`, `src/contracts/escalation.ts`, `tests/contracts/structuredSchemas.test.ts`
- Dependencies: T002
- Risk: medium
- Validation: schema validation unit tests
- Expected artifacts: full structured contract set

### T010 - Add schema versioning and migration metadata checks
- Linked IDs: 12.3, FR-O-001
- Scope: schema version registry and incompatible-change blocker
- Files (write): `src/contracts/versioning.ts`, `tests/contracts/versioning.test.ts`, `docs/schema-migrations.md`
- Dependencies: T008, T009
- Risk: medium
- Validation: unit tests for required version bump behavior
- Expected artifacts: contract version control

## Milestone 2: Router Core and Dispatch Layer (No Evaluator Automation Yet)

### T011 - Implement deterministic phase state machine
- Linked IDs: FR-B-001, FR-B-002, 26.1
- Scope: valid transitions across `research`, `prd`, `tasks`, `implementation`
- Files (write): `src/router/stateMachine.ts`, `tests/router/stateMachine.test.ts`
- Dependencies: T005
- Risk: medium
- Validation: transition table tests including invalid transitions
- Expected artifacts: deterministic workflow core

### T012 - Add round counter and round artifact writer
- Linked IDs: FR-B-003, FR-L-002, 12.2
- Scope: monotonic round IDs and `logs/round-XYZ.json` creation
- Files (write): `src/router/roundTracker.ts`, `src/logging/roundLogger.ts`, `tests/logging/roundLogger.test.ts`
- Dependencies: T011
- Risk: medium
- Validation: integration test over multiple rounds
- Expected artifacts: per-round IO logs

### T013 - Implement `meta/progress.md` updater with stable headings
- Linked IDs: FR-L-001, 12.2, Template 25.3
- Scope: append transition entries with timestamp/phase/action/outcome
- Files (write): `src/logging/progressLedger.ts`, `tests/logging/progressLedger.test.ts`
- Dependencies: T001, T011
- Risk: low
- Validation: parser compatibility and heading stability tests
- Expected artifacts: authoritative progress ledger

### T014 - Create router event bus and transition dispatcher
- Linked IDs: FR-B-001, FR-B-003, 26.3, 26.4
- Scope: event emission + deterministic next-step routing
- Files (write): `src/router/eventBus.ts`, `src/router/dispatcher.ts`, `tests/router/dispatcher.test.ts`
- Dependencies: T011, T005
- Risk: medium
- Validation: event-to-transition mapping tests
- Expected artifacts: deterministic orchestration engine

### T015 - Build non-evaluative agent dispatch orchestration
- Linked IDs: FR-B-001, FR-D-002, FR-D-003, FR-D-004
- Scope: execute research -> PRD -> tasks flow without evaluator branch logic
- Files (write): `src/router/pipelineRunner.ts`, `tests/router/pipelineRunner.smoke.test.ts`
- Dependencies: T014
- Risk: medium
- Validation: smoke test for sequential phase progression
- Expected artifacts: baseline routing pipeline

### T016 - Add project-description approval gate and immutability guard
- Linked IDs: FR-D-001, 10.2
- Scope: block research until approved brief exists; enforce immutable state after approval
- Files (write): `src/guards/projectDescriptionGuard.ts`, `tests/guards/projectDescriptionGuard.test.ts`
- Dependencies: T015
- Risk: low
- Validation: gating tests for approved/unapproved states
- Expected artifacts: controlled intake gate

### T017 - Implement changelog sidecar writer for guiding docs
- Linked IDs: FR-L-003, 10.2, Template 25.2
- Scope: idempotent changelog updates for `project-description`, `research-output`, `prd`, `tasks`, `conventions`
- Files (write): `src/logging/changelogWriter.ts`, `tests/logging/changelogWriter.test.ts`
- Dependencies: T013
- Risk: low
- Validation: idempotency tests for repeated same-hash revisions
- Expected artifacts: auditable doc change trail

## Milestone 3: Coder Loop, Test Gate, Debugger Retries

### T018 - Implement dependency-aware task scheduler
- Linked IDs: FR-E-003
- Scope: block `in_progress` until dependencies done; cycle detection
- Files (write): `src/scheduler/taskScheduler.ts`, `tests/scheduler/taskScheduler.test.ts`
- Dependencies: T008
- Risk: medium
- Validation: cycle detection and ordering tests
- Expected artifacts: safe execution ordering

### T019 - Implement batch planner (3-5 tasks default)
- Linked IDs: FR-E-004, 24.4
- Scope: grouped batch creation with explicit boundary metadata and justification for overrides
- Files (write): `src/scheduler/batchPlanner.ts`, `tests/scheduler/batchPlanner.test.ts`
- Dependencies: T018
- Risk: low
- Validation: batch size policy tests
- Expected artifacts: batched execution plans

### T020 - Build scoped file access enforcer
- Linked IDs: FR-E-002
- Scope: compare git diff changed files against task `files_write`
- Files (write): `src/guards/fileScopeEnforcer.ts`, `tests/guards/fileScopeEnforcer.test.ts`
- Dependencies: T008
- Risk: medium
- Validation: unauthorized file-change failure test
- Expected artifacts: write-scope protection

### T021 - Implement coder output validation and format-retry loop
- Linked IDs: FR-F-002, FR-K-001, FR-K-002, SAT-002
- Scope: validate `BatchResultSchema`; retry with schema errors up to 3 times
- Files (write): `src/execution/coderResultHandler.ts`, `tests/execution/coderResultHandler.test.ts`
- Dependencies: T009
- Risk: medium
- Validation: malformed-response retry escalation tests
- Expected artifacts: robust structured-output handling

### T022 - Add commit-per-task verifier
- Linked IDs: FR-F-001
- Scope: ensure one commit hash per completed task and batch invalidation on mismatch
- Files (write): `src/execution/commitVerifier.ts`, `tests/execution/commitVerifier.test.ts`
- Dependencies: T021
- Risk: medium
- Validation: commit count reconciliation tests
- Expected artifacts: task-to-commit integrity

### T023 - Implement blocker event emission path
- Linked IDs: FR-F-003, 26.3
- Scope: coder blocker payload + router suspension of downstream gates
- Files (write): `src/execution/blockerHandler.ts`, `tests/execution/blockerHandler.test.ts`
- Dependencies: T014, T021
- Risk: medium
- Validation: `coder_blocked` event path test
- Expected artifacts: blocker-safe pause path

### T024 - Implement test gate executor
- Linked IDs: FR-G-001
- Scope: run configured test command post-coder and record result
- Files (write): `src/execution/testGate.ts`, `tests/execution/testGate.test.ts`
- Dependencies: T021
- Risk: medium
- Validation: pass/fail route tests
- Expected artifacts: automated test gate

### T025 - Implement debugger retry loop (max 3)
- Linked IDs: FR-G-002
- Scope: retry debug remediation attempts with per-attempt logs
- Files (write): `src/execution/debugLoop.ts`, `tests/execution/debugLoop.test.ts`
- Dependencies: T024
- Risk: medium
- Validation: retry cap and escalation trigger tests
- Expected artifacts: bounded remediation loop

### T026 - Persist test evidence to round/progress logs
- Linked IDs: FR-G-003
- Scope: store pass/fail/error counts and latest status
- Files (write): `src/logging/testEvidenceLogger.ts`, `tests/logging/testEvidenceLogger.test.ts`
- Dependencies: T012, T024
- Risk: low
- Validation: batch cannot approve without evidence test
- Expected artifacts: auditable test metrics

## Milestone 4: Evaluator Triggers and Routing Decisions

### T027 - Implement trigger registry for evaluator-only events
- Linked IDs: FR-C-001, 24.2
- Scope: allow only configured triggers; reject non-trigger calls
- Files (write): `src/evaluator/triggerRegistry.ts`, `tests/evaluator/triggerRegistry.test.ts`
- Dependencies: T002, T014
- Risk: low
- Validation: trigger allow/deny tests
- Expected artifacts: strict evaluator dispatch policy

### T028 - Implement trigger context validator
- Linked IDs: FR-C-002
- Scope: validate required files/data before evaluator invocation
- Files (write): `src/evaluator/contextValidator.ts`, `tests/evaluator/contextValidator.test.ts`
- Dependencies: T027
- Risk: medium
- Validation: missing-context failure + progress logging test
- Expected artifacts: complete evaluator input bundles

### T029 - Implement evaluator decision router
- Linked IDs: FR-C-003
- Scope: map `approve|reject|escalate` to explicit next actions
- Files (write): `src/evaluator/decisionRouter.ts`, `tests/evaluator/decisionRouter.test.ts`
- Dependencies: T028
- Risk: medium
- Validation: decision-to-action mapping tests
- Expected artifacts: deterministic evaluator outcomes

### T030 - Wire research/prd/tasks completion evaluator flow
- Linked IDs: FR-D-002, FR-D-003, FR-D-004, FR-C-001
- Scope: emit `research_complete`, `prd_complete`, `tasks_complete`
- Files (write): `src/router/phaseCompletionHooks.ts`, `tests/router/phaseCompletionHooks.test.ts`
- Dependencies: T029
- Risk: low
- Validation: trigger emission integration test
- Expected artifacts: gated document phases

### T031 - Implement rejection feedback propagation to owning agent
- Linked IDs: FR-C-003, FR-D-002, FR-D-003
- Scope: pass actionable rejection notes and reopen correct phase
- Files (write): `src/evaluator/rejectionFlow.ts`, `tests/evaluator/rejectionFlow.test.ts`
- Dependencies: T029
- Risk: medium
- Validation: rejection round-trip tests
- Expected artifacts: corrective feedback loop

## Milestone 5: Rate-Limiter Pacing and Graceful Pause/Resume

### T032 - Implement provider/model capacity estimator
- Linked IDs: FR-J-002, 24.5
- Scope: windowed capacity calculation with configurable buffer
- Files (write): `src/rateLimit/capacityEstimator.ts`, `tests/rateLimit/capacityEstimator.test.ts`
- Dependencies: T006, T003
- Risk: medium
- Validation: low/adequate budget decision tests
- Expected artifacts: pre-dispatch capacity checks

### T033 - Add pre-dispatch defer logic on insufficient capacity
- Linked IDs: FR-J-002
- Scope: defer next step and log budget snapshot
- Files (write): `src/rateLimit/deferPolicy.ts`, `tests/rateLimit/deferPolicy.test.ts`
- Dependencies: T032
- Risk: low
- Validation: defer decision logging test
- Expected artifacts: safe throttling behavior

### T034 - Implement pause file generation and progress transition
- Linked IDs: FR-J-003, Template 25.4, 26.1
- Scope: write `meta/PAUSED.md`, mark pipeline `paused`
- Files (write): `src/rateLimit/pauseHandler.ts`, `tests/rateLimit/pauseHandler.test.ts`
- Dependencies: T033
- Risk: low
- Validation: pause artifact and state transition tests
- Expected artifacts: explicit paused state

### T035 - Integrate scheduler resume job creation hook
- Linked IDs: FR-J-003
- Scope: create NanoClaw resume task and log job ID/ETA
- Files (write): `src/rateLimit/resumeScheduler.ts`, `tests/rateLimit/resumeScheduler.test.ts`
- Dependencies: T034
- Risk: medium
- Validation: resume job creation mock tests
- Expected artifacts: automatic resume mechanism

### T036 - Implement resume-from-checkpoint logic
- Linked IDs: FR-J-003, FR-L-001
- Scope: continue execution from latest `progress.md` checkpoint
- Files (write): `src/recovery/resumeFromProgress.ts`, `tests/recovery/resumeFromProgress.test.ts`
- Dependencies: T013, T035
- Risk: medium
- Validation: paused-then-resumed integration test (SAT-005)
- Expected artifacts: graceful continuation path

### T037 - Enforce reasoning-tier concurrency guardrails
- Linked IDs: FR-J-004, SAT-008
- Scope: block parallel same-tier Codex jobs
- Files (write): `src/scheduler/concurrencyPolicy.ts`, `tests/scheduler/concurrencyPolicy.test.ts`
- Dependencies: T019
- Risk: medium
- Validation: same-tier blocked, mixed-tier allowed tests
- Expected artifacts: scheduler safety constraints

## Milestone 6: Code Review and Conditional Infosec Review

### T038 - Implement code review gate with schema validation
- Linked IDs: FR-H-001, FR-K-001
- Scope: run reviewer, validate `ReviewDecisionSchema`, block on reject
- Files (write): `src/review/codeReviewGate.ts`, `tests/review/codeReviewGate.test.ts`
- Dependencies: T009, T024
- Risk: medium
- Validation: approve/reject behavior tests
- Expected artifacts: correctness review gate

### T039 - Implement infosec conditional trigger logic
- Linked IDs: FR-H-002, SAT-004
- Scope: run infosec reviewer only for `infosec_relevant=true` tasks
- Files (write): `src/review/infosecGate.ts`, `tests/review/infosecGate.test.ts`
- Dependencies: T038, T008
- Risk: medium
- Validation: tagged vs untagged batch tests
- Expected artifacts: selective security review

### T040 - Implement reviewer rejection escalation thread counters
- Linked IDs: FR-H-003, 24.3
- Scope: track retry counts and overflow escalation
- Files (write): `src/review/rejectionRetryTracker.ts`, `tests/review/rejectionRetryTracker.test.ts`
- Dependencies: T029, T038
- Risk: medium
- Validation: retry overflow escalation test (SAT-003)
- Expected artifacts: bounded review retries

### T041 - Route critical/high infosec findings to evaluator/human
- Linked IDs: FR-H-002, FR-I-002, FR-I-003
- Scope: severity-aware escalation routing for security findings
- Files (write): `src/review/infosecEscalationRouter.ts`, `tests/review/infosecEscalationRouter.test.ts`
- Dependencies: T039, T029
- Risk: high
- Validation: high-severity escalation test
- Expected artifacts: policy-compliant vulnerability handling

## Milestone 7: Crash Recovery and Heartbeat

### T042 - Implement heartbeat manager for active coder containers
- Linked IDs: FR-M-001, 24.4
- Scope: heartbeat ping during active batch, stop on idle completion
- Files (write): `src/runtime/heartbeatManager.ts`, `tests/runtime/heartbeatManager.test.ts`
- Dependencies: T019
- Risk: low
- Validation: heartbeat start/stop interval tests
- Expected artifacts: controlled container lifecycle

### T043 - Implement interruption detector and stash workflow
- Linked IDs: FR-M-002, SAT-006
- Scope: detect interruption, stash uncommitted changes, log stash ref
- Files (write): `src/recovery/interruptionHandler.ts`, `tests/recovery/interruptionHandler.test.ts`
- Dependencies: T013, T022
- Risk: high
- Validation: interruption simulation tests
- Expected artifacts: deterministic recovery checkpoint

### T044 - Implement commit-count vs completed-task reconciliation on resume
- Linked IDs: FR-M-002
- Scope: compare commits to done tasks and mark unfinished tasks `interrupted`
- Files (write): `src/recovery/resumeReconciliation.ts`, `tests/recovery/resumeReconciliation.test.ts`
- Dependencies: T043
- Risk: medium
- Validation: mismatch detection tests
- Expected artifacts: accurate resumed task states

### T045 - Add resume integrity checks before restart
- Linked IDs: FR-M-003
- Scope: verify workspace cleanliness/stashes and required docs before resume
- Files (write): `src/recovery/integrityChecks.ts`, `tests/recovery/integrityChecks.test.ts`
- Dependencies: T044
- Risk: medium
- Validation: integrity fail/pass tests
- Expected artifacts: safe resume gate

### T046 - Add interruption template writer for `meta/progress.md`
- Linked IDs: Template 25.3, FR-L-001, FR-M-002
- Scope: standardized interrupted batch section with resume plan
- Files (write): `src/recovery/interruptionTemplateWriter.ts`, `tests/recovery/interruptionTemplateWriter.test.ts`
- Dependencies: T043
- Risk: low
- Validation: template format snapshot test
- Expected artifacts: consistent interruption records

## Milestone 8: Lessons Compression and CLAUDE Summary Optimization

### T047 - Implement append-only lessons logger
- Linked IDs: FR-N-001, 10.2
- Scope: append timestamped lesson entries with source task/agent
- Files (write): `src/memory/lessonsLogger.ts`, `tests/memory/lessonsLogger.test.ts`
- Dependencies: T001
- Risk: low
- Validation: append-only behavior tests
- Expected artifacts: operational memory stream

### T048 - Implement threshold-based lessons compression workflow
- Linked IDs: FR-N-002, 24.6
- Scope: compress oldest 30 entries when active >50; preserve key decisions
- Files (write): `src/memory/lessonsCompressor.ts`, `tests/memory/lessonsCompressor.test.ts`
- Dependencies: T047
- Risk: medium
- Validation: threshold trigger and count-after-compression tests
- Expected artifacts: bounded lessons context

### T049 - Implement `meta/CLAUDE.md` synthesis generator
- Linked IDs: FR-N-003, Template 25.5
- Scope: regenerate concise architecture/structure/completed/issues/lessons summary per batch
- Files (write): `src/memory/claudeSummaryGenerator.ts`, `tests/memory/claudeSummaryGenerator.test.ts`, `meta/CLAUDE.md`
- Dependencies: T047
- Risk: medium
- Validation: template completeness tests
- Expected artifacts: coder bootstrap context summary

### T050 - Wire lessons + CLAUDE updates into batch completion hook
- Linked IDs: FR-N-001, FR-N-003
- Scope: auto-run memory update and summary synthesis after each approved batch
- Files (write): `src/router/batchCompletionHooks.ts`, `tests/router/batchCompletionHooks.test.ts`
- Dependencies: T049, T026, T038
- Risk: medium
- Validation: end-of-batch hook integration tests
- Expected artifacts: continuous memory maintenance

## Cross-Cutting Atomic Tasks

### T051 - Add structured validation middleware for all inter-agent payloads
- Linked IDs: FR-K-001, FR-K-003
- Scope: central validation wrapper for structured-only payloads and prose bypass flags
- Files (write): `src/validation/structuredValidator.ts`, `src/validation/validationPolicy.ts`, `tests/validation/structuredValidator.test.ts`
- Dependencies: T008, T009
- Risk: medium
- Validation: structured pass/fail + prose bypass tests
- Expected artifacts: global contract enforcement

### T052 - Add sensitive-data redaction pass for round logs
- Linked IDs: FR-L-002, 22.4
- Scope: redact configured secret patterns before round log persistence
- Files (write): `src/logging/redaction.ts`, `tests/logging/redaction.test.ts`
- Dependencies: T012
- Risk: medium
- Validation: redaction unit tests with known secret fixtures
- Expected artifacts: safer audit logs

### T053 - Implement risk classification metadata enforcement
- Linked IDs: FR-I-001
- Scope: require `low|medium|high` + rationale on change-producing actions
- Files (write): `src/risk/riskClassifier.ts`, `tests/risk/riskClassifier.test.ts`
- Dependencies: T008, T021
- Risk: medium
- Validation: missing-risk block tests
- Expected artifacts: complete risk labels

### T054 - Implement risk-based routing policy
- Linked IDs: FR-I-002, SAT-007
- Scope: low auto path, medium evaluator path, high human escalation path
- Files (write): `src/risk/riskRouter.ts`, `tests/risk/riskRouter.test.ts`
- Dependencies: T053, T029
- Risk: high
- Validation: per-risk-level route tests
- Expected artifacts: policy-driven approvals

### T055 - Implement human escalation notifier integration contract
- Linked IDs: FR-I-003
- Scope: Daily Driver + Telegram notification payloads, pause-on-escalation state update
- Files (write): `src/escalation/humanNotifier.ts`, `src/escalation/escalationHandler.ts`, `tests/escalation/escalationHandler.test.ts`
- Dependencies: T054
- Risk: high
- Validation: escalation payload completeness tests
- Expected artifacts: human-in-the-loop escalation flow

### T056 - Add dependency presence startup checks (`execa`, `p-queue`, `date-fns`, `diff`)
- Linked IDs: FR-O-002, 16.1
- Scope: startup dependency verifier with actionable failure messages
- Files (write): `src/runtime/dependencyChecks.ts`, `tests/runtime/dependencyChecks.test.ts`, `docs/dependencies.md`
- Dependencies: T003
- Risk: low
- Validation: missing dependency failure tests
- Expected artifacts: deterministic runtime dependency gating

### T057 - Add rejected dependency guardrail checker
- Linked IDs: FR-O-003, 16.3
- Scope: scan dependency diff against rejected list and require override for additions
- Files (write): `src/runtime/rejectedDependencyGuard.ts`, `tests/runtime/rejectedDependencyGuard.test.ts`
- Dependencies: T056
- Risk: low
- Validation: rejected package detection tests
- Expected artifacts: architecture guardrail enforcement

### T058 - Add router rollback playbooks for high-risk areas
- Linked IDs: Section 20(8), FR-B-002, FR-J-003, FR-M-002
- Scope: rollback notes for routing, pause/resume, recovery tasks
- Files (write): `docs/rollback-playbook.md`
- Dependencies: T011, T034, T043
- Risk: medium
- Validation: doc lint/manual checklist review
- Expected artifacts: explicit rollback guidance

## Acceptance and Integration Test Tasks

### T059 - SAT-001 end-to-end happy path test harness
- Linked IDs: SAT-001, FR-B/D/E/F/G/H/L
- Scope: full pipeline simulation without infosec flags
- Files (write): `tests/sat/sat001.happyPath.test.ts`
- Dependencies: T050, T038
- Risk: medium
- Validation: SAT test pass
- Expected artifacts: end-to-end confidence baseline

### T060 - SAT-002 malformed structured output retry test
- Linked IDs: SAT-002, FR-K-002
- Scope: force malformed task/coder output and verify escalation on third failure
- Files (write): `tests/sat/sat002.formatRetry.test.ts`
- Dependencies: T021, T051
- Risk: low
- Validation: SAT test pass
- Expected artifacts: retry robustness proof

### T061 - SAT-003 reviewer rejection recovery test
- Linked IDs: SAT-003, FR-H-003
- Scope: inject major review rejection and verify reroute + retry increment
- Files (write): `tests/sat/sat003.reviewReject.test.ts`
- Dependencies: T040
- Risk: low
- Validation: SAT test pass
- Expected artifacts: review loop correctness

### T062 - SAT-004 conditional infosec execution test
- Linked IDs: SAT-004, FR-H-002
- Scope: paired tagged/untagged batches, verify selective infosec run
- Files (write): `tests/sat/sat004.infosecConditional.test.ts`
- Dependencies: T039
- Risk: low
- Validation: SAT test pass
- Expected artifacts: infosec gating proof

### T063 - SAT-005 rate-limit pause/resume test
- Linked IDs: SAT-005, FR-J-003
- Scope: simulate low capacity, verify pause file, alert, scheduled resume
- Files (write): `tests/sat/sat005.rateLimitPause.test.ts`
- Dependencies: T036
- Risk: medium
- Validation: SAT test pass
- Expected artifacts: controlled throttling proof

### T064 - SAT-006 crash and resume test
- Linked IDs: SAT-006, FR-M-002, FR-M-003
- Scope: interrupt mid-batch with uncommitted changes, verify stash + resume context
- Files (write): `tests/sat/sat006.crashResume.test.ts`
- Dependencies: T045
- Risk: high
- Validation: SAT test pass
- Expected artifacts: recovery reliability proof

### T065 - SAT-007 high-risk escalation test
- Linked IDs: SAT-007, FR-I-002, FR-I-003
- Scope: mark change high risk, verify immediate human escalation + no auto-continue
- Files (write): `tests/sat/sat007.highRiskEscalation.test.ts`
- Dependencies: T055
- Risk: high
- Validation: SAT test pass
- Expected artifacts: escalation policy proof

### T066 - SAT-008 concurrency guardrail test
- Linked IDs: SAT-008, FR-J-004
- Scope: queue same-tier high jobs and verify non-parallel execution
- Files (write): `tests/sat/sat008.concurrencyGuardrail.test.ts`
- Dependencies: T037
- Risk: medium
- Validation: SAT test pass
- Expected artifacts: concurrency safety proof

### T067 - Definition-of-done verification checklist task
- Linked IDs: Section 19
- Scope: verify all P0 complete, SAT-001..SAT-008 pass, docs/logs operationally complete
- Files (write): `docs/release-checklist-v1.md`
- Dependencies: T059-T066
- Risk: low
- Validation: checklist review + CI gate
- Expected artifacts: release-ready completion record

## Suggested Execution Rules for Coding Agent
- Keep one commit per atomic task ID.
- Do not combine schema creation with unrelated routing logic.
- Run at least unit tests for each task and SAT coverage per milestone completion.
- For tasks T041, T043, T054, T055, T064, T065: require explicit rollback notes in commit message/body.
- Update `meta/progress.md` at start/end of each task.
