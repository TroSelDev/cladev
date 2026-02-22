# Product Requirements Document (PRD)
# ClaDev Agent Architecture - Autonomous Software Delivery Pipeline

## 1. Document Control
- Document ID: `PRD-CLADEV-PIPELINE-v1`
- Status: Draft for implementation
- Date: 2026-02-22
- Owner: ClaDev Platform Team
- Source of truth: `ClaDev-Agent-Architecture.md`
- Intended consumer: Implementation agent that decomposes requirements into atomic engineering tasks

## 2. Executive Summary
ClaDev is a single-process autonomous software delivery pipeline built on NanoClaw infrastructure. It coordinates specialized agents across research, PRD generation, task decomposition, coding, testing, review, and escalation. The architecture is intentionally split between low-cost deterministic routing and high-quality evaluation. The system is designed to maximize traceability, cost control, and operational safety while preserving human-in-the-loop escalation for high-risk decisions.

This PRD defines the complete product behavior, constraints, data contracts, acceptance criteria, and rollout plan needed for implementation.

## 3. Problem Statement
Autonomous coding workflows fail in production when they lack:
- deterministic control flow
- strict data contracts
- robust retry and escalation paths
- hard gates for test execution
- cost and rate-limit awareness
- durable operational memory

The architecture solves these issues by separating orchestration responsibilities, enforcing structured validation, and introducing bounded feedback loops with explicit escalation.

## 4. Product Goals
### 4.1 Primary Goals
1. Deliver a robust autonomous pipeline from project description to implemented code with auditability.
2. Minimize expensive high-reasoning calls without reducing decision quality.
3. Guarantee controlled retries and deterministic escalation at all pipeline stages.
4. Enforce quality gates through automated tests, code review, and optional infosec review.
5. Operate within consumer subscription rate limits with graceful pause/resume.
6. Preserve cross-round learning through structured operational memory.

### 4.2 Success Metrics (Product KPIs)
1. Orchestration efficiency: at least 60% fewer evaluator-grade calls compared to single-orchestrator baseline.
2. Context efficiency: at least 40% fewer coder input tokens via scoped file context.
3. Security review efficiency: at least 70% reduction in high-tier infosec calls by conditional execution.
4. Reliability: at least 95% successful resume after interruption without manual state reconstruction.
5. Validation quality: 100% structured outputs validated before downstream consumption.
6. Human escalation quality: 100% high-risk changes trigger human escalation workflow.

## 5. Non-Goals
1. Multi-node distributed orchestration.
2. Replacing NanoClaw core infrastructure.
3. Introducing generic LLM abstraction frameworks.
4. Real-time collaborative editing by multiple humans.
5. Autonomous approval of high-risk destructive changes.

## 6. Users and Stakeholders
### 6.1 Primary User
- Developer/operator running autonomous project implementation via Daily Driver.

### 6.2 Secondary Stakeholders
- Platform maintainer of pipeline runtime.
- Security reviewer consuming infosec findings.
- Audit/compliance consumer of logs and changelogs.

### 6.3 Agent Personas (System Actors)
- Daily Driver: conversational intake and human interface.
- Router: deterministic workflow engine.
- Evaluator: high-quality gating and escalation decisions.
- Researcher: technical discovery and best-practice synthesis.
- PRD Architect: full requirement drafting.
- Task Architect: atomic task specification.
- Coder: implementation.
- Code Reviewer: correctness gate.
- Infosec Reviewer: security gate for tagged changes.
- Debugger: failure remediation for tests/blockers.

## 7. Assumptions and Constraints
1. Runtime model is single-process orchestration on one host (Mac mini context).
2. Pipeline runs on consumer subscriptions with hard rate limits.
3. Agent roles and model allocations are fixed unless config is intentionally updated.
4. Git repository is the source of truth for code history; one task maps to one commit.
5. Structured inter-agent artifacts must validate against Zod schemas.
6. Prose artifacts are markdown and are not schema-validated.
7. Scoped context is mandatory for coder and debugger execution.
8. High-risk changes require human approval via Daily Driver + Telegram notification flow.

## 8. Scope
### 8.1 In Scope
1. End-to-end phase flow from project description to implementation completion.
2. Deterministic orchestration with evaluator trigger integration.
3. Batch-based coding loop with test gate, debug retries, and review gates.
4. Rate-limit pacing, pause/resume scheduling, and token accounting.
5. Crash recovery, heartbeat lifecycle management, and progress checkpointing.
6. Operational memory (`lessons.md`) with compression policy.
7. Complete audit logging for round IO and token usage.

### 8.2 Out of Scope
1. Horizontal scaling across workers.
2. Replacing SQLite-based runtime persistence.
3. Generalized plugin marketplace for third-party agent types.
4. Full markdown semantic validation for prose documents.

## 9. System Overview
### 9.1 High-Level Flow
1. Daily Driver captures and confirms `project-description.md`.
2. Router starts Phase 1 research, then evaluator gate.
3. Router starts Phase 2 PRD generation, then evaluator gate.
4. Router starts Phase 3 task decomposition, then evaluator gate.
5. Router runs Phase 4 implementation loop per batch:
   - coder execution with commit-per-task
   - auto test gate
   - debugger loop on test failure
   - code review gate
   - conditional infosec review gate
   - evaluator approval/rejection decision
6. Router advances batch by batch until completion.
7. Router updates operational memory and compressed coder context each batch.

### 9.2 Escalation Paths
1. Coder blocker -> Router -> Evaluator -> one of: task rewrite, research clarification, PRD adjustment, human escalation.
2. Reviewer rejection -> Router -> Evaluator -> one of: return to coder, architectural correction via PRD architect, human escalation.
3. Retry policy:
   - max 3 retries per level
   - max 2 levels before human escalation

### 9.3 Risk Classification
- Low: auto-approved changes with no evaluator intervention.
- Medium: evaluator review required.
- High: mandatory human escalation through Daily Driver + Telegram.

## 10. Workspace and Document Architecture
### 10.1 Required Directory Structure
The system must maintain:
- `docs/`
- `meta/`
- `logs/`
- `pipeline/`
- project `src/` and `tests/`

### 10.2 Governance Rules
1. `project-description.md` becomes immutable after approval unless explicit change process is triggered.
2. Guiding docs (`project-description`, `research-output`, `prd`, `tasks`, `conventions`) maintain changelog sidecars.
3. `progress.md` is the authoritative mutable state record.
4. `lessons.md` acts as operational memory and must be append-only except during managed compression.
5. `meta/CLAUDE.md` is regenerated summary context for coder bootstrapping.

## 11. Detailed Functional Requirements

### 11.1 FR-A: Agent Registry and Model Allocation

#### FR-A-001 Role-to-model mapping
- Priority: P0
- Requirement: System must enforce configured model allocation per role.
- Acceptance Criteria:
1. Pipeline reads role model mapping from config at startup.
2. Runtime rejects unknown role or model binding.
3. Any attempt to assign banned model pattern (`claude-haiku-*`) is blocked and logged.

#### FR-A-002 Reasoning tier enforcement
- Priority: P0
- Requirement: Each role must execute at configured reasoning tier.
- Acceptance Criteria:
1. Invocation payload contains explicit reasoning tier.
2. Runtime logs role, model, and reasoning tier per call.
3. Tier mismatch results in hard failure before dispatch.

### 11.2 FR-B: Router and Workflow Orchestration

#### FR-B-001 Deterministic routing
- Priority: P0
- Requirement: Router must own all non-evaluative state transitions.
- Acceptance Criteria:
1. Transitions are rule-based, not freeform model decisions.
2. For each phase completion event, next step is deterministic.
3. Transition decisions are written to `meta/progress.md` and round log.

#### FR-B-002 Phase state machine
- Priority: P0
- Requirement: Router must implement explicit phase state machine.
- Acceptance Criteria:
1. Supported phases: `research`, `prd`, `tasks`, `implementation`.
2. Supported terminal states: `completed`, `paused`, `failed`, `escalated_to_human`.
3. Invalid transition attempts are rejected with error log.

#### FR-B-003 Round bookkeeping
- Priority: P0
- Requirement: Every orchestration cycle must produce round artifacts.
- Acceptance Criteria:
1. Router increments round counter monotonically.
2. Router writes `logs/round-XYZ.json` for each round.
3. Round artifact contains trigger event, involved agents, decision, and outputs.

### 11.3 FR-C: Evaluator Trigger Engine

#### FR-C-001 Trigger-only evaluator dispatch
- Priority: P0
- Requirement: Evaluator is invoked only for configured triggers.
- Acceptance Criteria:
1. Trigger list includes exactly the required events from architecture config.
2. Non-trigger events never call evaluator.
3. Router logs trigger source and context bundle.

#### FR-C-002 Trigger context completeness
- Priority: P0
- Requirement: Each evaluator trigger must include required contextual files/data.
- Acceptance Criteria:
1. Context contract is validated before evaluator call.
2. Missing context blocks call and marks round as `failed`.
3. Failure reason is added to `progress.md`.

#### FR-C-003 Evaluator decision handling
- Priority: P0
- Requirement: Evaluator decisions must map to explicit next actions.
- Acceptance Criteria:
1. Supported decisions: `approve`, `reject`, `escalate`.
2. `approve` continues phase flow.
3. `reject` routes to owning agent with actionable feedback.
4. `escalate` routes to next escalation level or human based on policy.

### 11.4 FR-D: Intake, Research, and Document Authoring

#### FR-D-001 Project description intake
- Priority: P0
- Requirement: Daily Driver must persist approved project brief to `docs/project-description.md`.
- Acceptance Criteria:
1. Version and approval timestamp recorded.
2. Initial changelog entry created in `project-description.changelog.md`.
3. Router cannot start research without approved project description.

#### FR-D-002 Research generation flow
- Priority: P0
- Requirement: Researcher generates `docs/research-output.md` from project description.
- Acceptance Criteria:
1. Output persisted and versioned.
2. Evaluator trigger `research_complete` fired.
3. Reject path returns concrete correction directives to Researcher.

#### FR-D-003 PRD generation flow
- Priority: P0
- Requirement: PRD Architect generates `docs/prd.md` from project description + research.
- Acceptance Criteria:
1. Output persisted and versioned.
2. Evaluator trigger `prd_complete` fired.
3. Rejection appends rationale to PRD changelog.

#### FR-D-004 Task decomposition flow
- Priority: P0
- Requirement: Task Architect generates `docs/tasks.md` using PRD + research + conventions.
- Acceptance Criteria:
1. Output persisted and versioned.
2. Evaluator trigger `tasks_complete` fired.
3. Approved task list must be parseable into structured task objects.

### 11.5 FR-E: Task Model and Scoped Context

#### FR-E-001 Task schema completeness
- Priority: P0
- Requirement: Every task must contain required fields (status, risk, infosec relevance, file scope, dependencies, acceptance criteria, batch).
- Acceptance Criteria:
1. Missing required field fails validation.
2. Invalid enum values fail validation.
3. Invalid task IDs fail validation.

#### FR-E-002 Scoped read/write enforcement
- Priority: P0
- Requirement: Coder and debugger may only modify files declared in `files_write`.
- Acceptance Criteria:
1. Diff checker compares changed files to allowed write list.
2. Unauthorized file modification marks task failed.
3. Failure includes remediation instruction and optional retry.

#### FR-E-003 Dependency-aware scheduling
- Priority: P0
- Requirement: Task execution order must respect explicit dependencies.
- Acceptance Criteria:
1. Task cannot move to `in_progress` until all dependencies are `done`.
2. Dependency cycle detection blocks run and escalates.
3. Scheduler writes dependency resolution decisions to progress log.

#### FR-E-004 Batch semantics
- Priority: P0
- Requirement: Implementation operates on batches of 3-5 related tasks unless overridden by constraints.
- Acceptance Criteria:
1. Batch boundaries are explicit in state.
2. Batch size outside allowed range requires logged justification.
3. Batch completion emits summary event.

### 11.6 FR-F: Coder Execution Loop

#### FR-F-001 Commit per task
- Priority: P0
- Requirement: Coder must produce one git commit per successfully completed task.
- Acceptance Criteria:
1. Commit hash is associated with task ID in batch result.
2. Multiple completed tasks in batch produce matching commit count.
3. Missing commit for completed task marks batch invalid.

#### FR-F-002 Structured coder output
- Priority: P0
- Requirement: Coder returns structured batch result object validated by schema.
- Acceptance Criteria:
1. `BatchResultSchema` validation runs on each coder response.
2. Validation failure triggers format retry.
3. Third consecutive format failure escalates to evaluator.

#### FR-F-003 Blocker signaling
- Priority: P0
- Requirement: Coder can emit blocker event with task and diff context.
- Acceptance Criteria:
1. Blocker creates escalation record.
2. Evaluator trigger `coder_blocked` fires with required context.
3. Router suspends downstream review/test for blocked task.

### 11.7 FR-G: Automated Test Gate and Debugger Loop

#### FR-G-001 Test gate execution
- Priority: P0
- Requirement: Router must execute configured tests automatically after coder output and before review.
- Acceptance Criteria:
1. Test command execution result is captured.
2. Pass path proceeds to review.
3. Fail path routes to debugger.

#### FR-G-002 Debugger retry loop
- Priority: P0
- Requirement: Debugger may attempt remediation up to 3 loops per failure context.
- Acceptance Criteria:
1. Each debug attempt is logged with changed files and outcome.
2. After max retries, escalation to evaluator occurs.
3. Evaluator decides re-scope, re-research, PRD adjustment, or human escalation.

#### FR-G-003 Test evidence persistence
- Priority: P1
- Requirement: Test summary metrics must be persisted per batch.
- Acceptance Criteria:
1. Passed/failed/error counts persisted in round log.
2. Latest test status reflected in `progress.md`.
3. Batch cannot be approved without test evidence.

### 11.8 FR-H: Code Review and Infosec Review

#### FR-H-001 Code review gate
- Priority: P0
- Requirement: Code reviewer must evaluate correctness, edge cases, and test adequacy.
- Acceptance Criteria:
1. Review decision validates against `ReviewDecisionSchema`.
2. Rejection includes issue severity and task mapping.
3. Rejected batch cannot proceed to next batch.

#### FR-H-002 Conditional infosec review
- Priority: P0
- Requirement: Infosec reviewer runs only when batch contains tasks marked `infosec_relevant = true`.
- Acceptance Criteria:
1. Non-tagged batches skip infosec call.
2. Tagged batches invoke infosec reviewer and validate output schema.
3. Critical/high vulnerability forces evaluator review or human escalation by policy.

#### FR-H-003 Reviewer rejection routing
- Priority: P0
- Requirement: Reviewer rejection routes through evaluator with retries and escalation limits.
- Acceptance Criteria:
1. Evaluator trigger `reviewer_reject` is fired.
2. Retry counters are tracked per rejection thread.
3. Retry overflow escalates according to limits.

### 11.9 FR-I: Risk Management and Human Escalation

#### FR-I-001 Risk classification required
- Priority: P0
- Requirement: Every change-producing action must be labeled `low`, `medium`, or `high` risk.
- Acceptance Criteria:
1. Risk value is required in task/change metadata.
2. Missing risk classification blocks approval.
3. Risk classification and rationale are logged.

#### FR-I-002 Risk-based routing policy
- Priority: P0
- Requirement: Routing must follow risk level policy.
- Acceptance Criteria:
1. Low risk auto-approval permitted.
2. Medium risk requires evaluator decision.
3. High risk requires human escalation.

#### FR-I-003 Human escalation protocol
- Priority: P0
- Requirement: High risk or exhausted escalation path must notify human via Daily Driver and Telegram.
- Acceptance Criteria:
1. Notification includes reason, context, and next action requested.
2. Pipeline state moves to `paused_pending_human`.
3. Resume only after explicit human decision is recorded.

### 11.10 FR-J: Rate Limits, Queueing, and Scheduling

#### FR-J-001 Token usage logging
- Priority: P0
- Requirement: Every agent invocation must append a record to `logs/token-usage.jsonl`.
- Acceptance Criteria:
1. Entry validates against token usage schema.
2. Includes timestamp, model, provider, token counts, duration, round, task.
3. Missing log entry is treated as pipeline integrity error.

#### FR-J-002 Capacity estimation
- Priority: P0
- Requirement: Router must estimate remaining provider/model capacity before scheduling step.
- Acceptance Criteria:
1. Estimator uses configured windows and buffer percentage.
2. If insufficient capacity, next step is deferred.
3. Estimation decision logged with remaining budget snapshot.

#### FR-J-003 Graceful pause and auto-resume
- Priority: P0
- Requirement: On low capacity, pipeline must pause safely and schedule resume.
- Acceptance Criteria:
1. `meta/PAUSED.md` created with reason and ETA.
2. Telegram notification sent with progress and resume estimate.
3. NanoClaw scheduler task created for automatic resume.
4. Resume continues from latest checkpoint in `progress.md`.

#### FR-J-004 Concurrency guardrails
- Priority: P0
- Requirement: Router must enforce reasoning-tier concurrency policy.
- Acceptance Criteria:
1. Two Codex agents with same tier are not run in parallel.
2. Allowed overlap example: high + medium.
3. Disallowed overlap example: high + high.

### 11.11 FR-K: Validation and Data Contracts

#### FR-K-001 Structured validation coverage
- Priority: P0
- Requirement: All structured outputs between agents must be validated using Zod.
- Acceptance Criteria:
1. Task list, batch result, review decisions, infosec decisions, token usage, escalation records, and structured research segments are validated.
2. Validation result and errors are logged.
3. No downstream processing occurs on invalid data.

#### FR-K-002 Format correction retries
- Priority: P0
- Requirement: Invalid structured output triggers up to 3 format-correction retries.
- Acceptance Criteria:
1. Retry prompt includes precise schema failure details.
2. Retry count stored per agent and context.
3. Third failure escalates to evaluator.

#### FR-K-003 Prose validation exclusion
- Priority: P1
- Requirement: Prose docs are not schema-validated, but must follow template conventions.
- Acceptance Criteria:
1. PRD/research/project description bypass Zod.
2. Exclusion is explicit in validation config.
3. Convention linting can run separately without blocking schema pipeline.

### 11.12 FR-L: State, Logging, and Audit Trail

#### FR-L-001 Progress ledger
- Priority: P0
- Requirement: `meta/progress.md` must be updated on every state transition.
- Acceptance Criteria:
1. Each entry includes timestamp, phase, action, outcome.
2. Interrupted tasks and resume instructions are explicit.
3. File is human-readable and machine-parseable via stable headings.

#### FR-L-002 Round IO logging
- Priority: P0
- Requirement: Full agent input/output per round must be persisted.
- Acceptance Criteria:
1. `logs/round-XYZ.json` contains prompts, outputs, validation status, and decisions.
2. Sensitive content redaction policy is applied where needed.
3. Round log index is discoverable from progress entries.

#### FR-L-003 Changelog automation
- Priority: P1
- Requirement: Guiding docs must auto-update sidecar changelogs on meaningful revisions.
- Acceptance Criteria:
1. Each changelog entry includes timestamp, change summary, reason, approval source, and affected tasks.
2. No code-file changelog entries are generated.
3. Changelog generation is idempotent for same revision hash.

### 11.13 FR-M: Crash Recovery and Session Lifecycle

#### FR-M-001 Heartbeat lifecycle control
- Priority: P0
- Requirement: Router must send heartbeat ping to active coder container between tasks in batch.
- Acceptance Criteria:
1. Ping interval follows config (`heartbeat_interval_seconds`).
2. Heartbeat only while work remains in active batch.
3. Container naturally expires after idle timeout when no pings are sent.

#### FR-M-002 Interruption recovery
- Priority: P0
- Requirement: Router must recover from process/container interruption deterministically.
- Acceptance Criteria:
1. On interruption, router checks git status, stashes uncommitted changes, and logs stash reference.
2. Commit count is compared against completed task count.
3. Unfinished tasks are marked `interrupted`.
4. Resume call includes stash diff and interrupted task context.

#### FR-M-003 Resume integrity checks
- Priority: P1
- Requirement: Resume path must verify workspace consistency before restarting.
- Acceptance Criteria:
1. Validate branch cleanliness or tracked stashes.
2. Validate presence of required docs and progress ledger.
3. Block resume and escalate if integrity checks fail.

### 11.14 FR-N: Operational Memory and Context Compression

#### FR-N-001 Lessons capture
- Priority: P1
- Requirement: Agents may append actionable lessons to `meta/lessons.md`.
- Acceptance Criteria:
1. Entry format includes timestamp, source task/agent, and lesson statement.
2. Entries are append-only before compression.
3. Lessons are referenced in coder context package.

#### FR-N-002 Lessons compression policy
- Priority: P1
- Requirement: When active entries exceed 50, compress oldest 30 entries into summary section using Sonnet.
- Acceptance Criteria:
1. Compression preserves key operational decisions.
2. Compressed summary is timestamped.
3. Active entry count after compression is within threshold.

#### FR-N-003 CLAUDE.md synthesis
- Priority: P0
- Requirement: Router regenerates `meta/CLAUDE.md` after each batch.
- Acceptance Criteria:
1. Includes architecture snapshot, map of code structure, completed tasks, open issues, and key lessons.
2. Coder receives this file in next batch context.
3. File remains concise and updated.

### 11.15 FR-O: Configuration and Dependency Management

#### FR-O-001 Central config contract
- Priority: P0
- Requirement: Pipeline must load and validate central config for triggers, models, limits, batching, validation, and lessons policy.
- Acceptance Criteria:
1. Startup fails fast on invalid config.
2. Effective config snapshot logged at run start.
3. Config version referenced in round logs.

#### FR-O-002 Required dependency set
- Priority: P0
- Requirement: Runtime must include `execa`, `p-queue`, `date-fns`, `diff` (+ types where needed).
- Acceptance Criteria:
1. Build/runtime checks verify dependency presence.
2. Missing dependency blocks startup with actionable error.
3. Dependency roles are documented in developer docs.

#### FR-O-003 Technology guardrails
- Priority: P1
- Requirement: Explicitly rejected stack components must not be introduced without architecture change approval.
- Acceptance Criteria:
1. Rejected libs list exists in architecture constraints.
2. Dependency diff detection can flag additions from rejected list.
3. Introductions require human override decision.

## 12. Data Contracts
### 12.1 Structured Schemas (Normative)
The following schema entities are mandatory and versioned:
1. `TaskSchema` and `TaskListSchema`
2. `BatchResultSchema`
3. `ReviewDecisionSchema`
4. `InfSecReviewSchema`
5. `TokenUsageSchema`
6. `EscalationSchema`
7. `ResearchResultSchema` (structured subset)

### 12.2 File-Level Contracts
1. `docs/tasks.md` must parse into `TaskListSchema` without lossy interpretation.
2. `logs/token-usage.jsonl` must be valid JSONL entries each matching schema.
3. `meta/progress.md` must include deterministic headings for parser compatibility.
4. `logs/round-XYZ.json` must include validation results for all structured outputs in that round.

### 12.3 Contract Versioning
1. Every schema change requires version bump and migration note.
2. Router must log schema version used per round.
3. Incompatible schema change blocks run unless migration path exists.

## 13. Non-Functional Requirements
### 13.1 Reliability
1. Pipeline must tolerate agent format errors through bounded retries.
2. Pipeline must recover from coder interruption without losing completed commits.
3. Pipeline must preserve ability to resume from latest checkpoint.

### 13.2 Performance
1. End-to-end path for phases 1-3 must be runnable in one session under normal limits.
2. Batch execution must minimize repeated context loading via alive container sessions.
3. Diff-based review contexts should be preferred over full-file payloads.

### 13.3 Cost Efficiency
1. Router-first orchestration must minimize evaluator invocations.
2. Scoped context must constrain coder prompt size.
3. Infosec reviewer invocation must be conditional by tag.

### 13.4 Maintainability
1. All core pipeline modules must be in `pipeline/` with clear responsibility boundaries.
2. Logging and schema validation must be standardized and reusable.
3. Configuration-driven behavior must avoid hardcoded runtime values.

### 13.5 Security
1. Security review output must include vulnerability severity and remediation guidance.
2. High-risk changes must never auto-apply without human decision.
3. Audit artifacts must support post-incident analysis.

## 14. Operational Workflows (Detailed)
### 14.1 Happy Path
1. Intake approved.
2. Research generated and evaluator-approved.
3. PRD generated and evaluator-approved.
4. Tasks generated and evaluator-approved.
5. For each batch: coder -> tests pass -> review pass -> optional infosec pass -> evaluator approve.
6. Project state marked completed.

### 14.2 Format Failure Path
1. Agent returns invalid structured data.
2. Router validates and logs schema errors.
3. Router requests format correction (retry 1..3).
4. On third failure, evaluator escalation.

### 14.3 Blocker Path
1. Coder emits blocker.
2. Router packages context and triggers evaluator.
3. Evaluator decides reroute target.
4. Router applies decision and resumes.

### 14.4 Rate Limit Pause Path
1. Preflight capacity estimate fails.
2. Router writes `PAUSED.md`, notifies Telegram, schedules resume.
3. Scheduled resume reads progress and continues from checkpoint.

### 14.5 Crash Recovery Path
1. Runtime interruption detected.
2. Router stashes uncommitted changes and maps completed commits.
3. Remaining tasks marked interrupted/not-started.
4. Next run resumes with stash diff context.

## 15. Telemetry and Reporting
### 15.1 Mandatory Logs
1. Token usage JSONL.
2. Per-round IO JSON.
3. Progress markdown ledger.
4. Changelog entries for guiding docs.

### 15.2 Operational Dashboards (Minimum)
1. Calls per model and reasoning tier.
2. Token burn per phase and per agent.
3. Retry/escalation counts by trigger.
4. Batch throughput and failure reasons.

### 15.3 Alerting
1. Human escalation alert.
2. Rate-limit pause alert.
3. Repeated validation failure alert.
4. Crash/recovery alert.

## 16. Dependencies and Technical Decisions
### 16.1 Required External Libraries
1. `execa`: process execution with robust handling.
2. `p-queue`: concurrency and queue control.
3. `date-fns`: rate window and schedule computations.
4. `diff`: compact review context and write-scope enforcement.

### 16.2 Existing Stack Dependencies
1. `zod` for contracts.
2. `pino` for logging.
3. `better-sqlite3` for persistence.
4. `croner` for scheduler semantics.
5. `grammy` for Telegram channel integration.

### 16.3 Explicitly Rejected Additions
1. LangChain/Vercel AI SDK/LiteLLM abstraction layers.
2. Redis/Bull queue layer for single-node runtime.
3. Additional logging framework beside Pino.

## 17. Implementation Milestones
### 17.1 Recommended Build Order
1. Schema + token logging + workspace scaffolding.
2. Router core + agent dispatch layer (without evaluator automation).
3. Coder loop + test gate + debugger retries.
4. Evaluator triggers and routing decisions.
5. Rate-limiter pacing + graceful pause/resume.
6. Code reviewer + conditional infosec reviewer.
7. Crash recovery + heartbeat.
8. Lessons compression + CLAUDE summary optimization.

### 17.2 Time Estimate (Active Engineering Time)
1. End-to-end minimal pipeline (phases 1-3): 2-3 intensive workdays.
2. Full feature-complete pipeline: 5-7 workdays.

## 18. System Acceptance Test Matrix
### SAT-001 End-to-end happy path
- Preconditions: Valid project description and conventions.
- Steps: Run complete pipeline with non-security tasks.
- Expected: All phases complete, all logs generated, project marked completed.

### SAT-002 Structured output validation retry
- Preconditions: Force malformed task JSON output.
- Steps: Run task-architect stage.
- Expected: Two retries possible, third failure escalates to evaluator.

### SAT-003 Review rejection recovery
- Preconditions: Inject review rejection with major issue.
- Steps: Execute implementation batch review.
- Expected: Batch rejected, evaluator routes back to coder, retry counter increments.

### SAT-004 Infosec conditional execution
- Preconditions: One batch with infosec tags, one without.
- Steps: Run both batches.
- Expected: Infosec reviewer invoked only for tagged batch.

### SAT-005 Rate-limit graceful pause
- Preconditions: Simulated low capacity.
- Steps: Attempt next agent call.
- Expected: Pause state file + Telegram alert + scheduled resume task.

### SAT-006 Crash and resume
- Preconditions: Interrupt coder mid-batch with uncommitted changes.
- Steps: Restart pipeline.
- Expected: Changes stashed, interrupted tasks marked, run resumes with stash diff context.

### SAT-007 High-risk escalation
- Preconditions: Mark change as high risk.
- Steps: Submit for approval.
- Expected: Immediate human escalation; no automatic continuation.

### SAT-008 Concurrency guardrail
- Preconditions: Queue two high-tier Codex jobs.
- Steps: Run scheduler.
- Expected: No parallel execution for same reasoning tier.

## 19. Definition of Done
The product is done when all conditions are met:
1. All P0 requirements implemented and verified.
2. SAT-001 through SAT-008 pass in controlled test environment.
3. End-to-end logs are complete and parsable.
4. Pause/resume and crash recovery flows are validated.
5. Human escalation workflow is verified with Telegram integration.
6. Documentation for config, schemas, and operational procedures is complete.

## 20. Task Decomposition Guidance for Downstream Agent
Use this PRD as the decomposition source with the following constraints:
1. Decompose by functional requirement ID (`FR-*`) and acceptance criteria.
2. Create atomic tasks that each change one cohesive behavior and map to one commit.
3. Every atomic task must specify:
   - linked requirement IDs
   - files to read/write
   - dependencies
   - risk level
   - validation command(s)
   - expected artifact(s)
4. Sequence tasks using milestone order in Section 17.
5. Mark tasks that require integration tests versus unit tests.
6. Treat schema creation and validation wiring as separate atomic tasks.
7. Treat operational logging and telemetry fields as explicit deliverables, not implicit side effects.
8. Include rollback notes for tasks touching routing, pause/resume, or recovery paths.

## 21. Risks and Mitigations
1. Prompt instability across agents.
   - Mitigation: strict schemas, format retries, evaluator escalation.
2. Rate-limit exhaustion during tuning.
   - Mitigation: queue pacing, buffer percentage, graceful pause/resume.
3. Silent coder process failures.
   - Mitigation: execa timeouts, structured batch result validation, crash recovery flow.
4. Context drift over long runs.
   - Mitigation: CLAUDE summary regeneration and lessons compression.
5. Over-scoped code changes by coder.
   - Mitigation: enforced `files_write` diff validation.

## 22. Open Questions (For Product Owner Review)
1. Should low-risk auto-approval still require asynchronous evaluator sampling (for QA audit) on a configurable percentage?
2. What is the minimum retention period for round logs and token logs?
3. Should human escalation support channels beyond Telegram in v1?
4. Is there a required policy for secrets redaction in stored round prompts/outputs?

## 23. Traceability Matrix (Architecture -> PRD)
1. Agent roles/model allocation -> Section 11.1, 11.3, 16.
2. Pipeline flow and escalation loops -> Section 9, 11.2, 14.
3. Workspace and context transfer rules -> Section 10, 11.5.
4. Task format and scoped context -> Section 11.5, 12.
5. Heartbeat and crash recovery -> Section 11.13.
6. Rate-limit strategy and sequencing -> Section 11.10, 13.
7. Lessons memory + compression -> Section 11.14.
8. Zod validation strategy -> Section 11.11, 12.
9. Dependencies and rejected technologies -> Section 16.
10. Estimates and build order -> Section 17.

## 24. Normative Baseline Configuration (v1)
This section is normative unless explicitly overridden by approved config change.

### 24.1 Role and Model Allocation Matrix
| Role | Model | Reasoning Tier | Notes |
| --- | --- | --- | --- |
| Daily Driver | `claude-sonnet-4.6` | standard | Human dialogue and intake |
| Router | `claude-sonnet-4.6` | standard | Deterministic routing and status updates |
| Evaluator | `claude-opus-4.6` | max | Quality gate and escalation decisions |
| Researcher | `gpt-5.3-codex` | high | Research and best practices |
| PRD Architect | `claude-opus-4.6` | max | Full PRD drafting |
| Task Architect | `claude-sonnet-4.6` | max | Atomic task decomposition |
| Coder | `gpt-5.3-codex` | medium | Implementation |
| Code Reviewer | `gpt-5.3-codex` | medium | Correctness review |
| Infosec Reviewer | `gpt-5.3-codex` | high | Security review for tagged tasks |
| Debugger | `gpt-5.3-codex` | medium | Test failure remediation |

### 24.2 Evaluator Trigger Contract
| Event | Required Context |
| --- | --- |
| `research_complete` | `research-output.md`, `project-description.md` |
| `prd_complete` | `prd.md`, `research-output.md`, `project-description.md` |
| `tasks_complete` | `tasks.md`, `prd.md` |
| `coder_blocked` | blocker description, relevant task, git diff |
| `reviewer_reject` | review comments, affected tasks, code diff |
| `max_retries_reached` | full escalation context |
| `risk_high` | change proposal + rationale; route to human |

### 24.3 Escalation Limits
1. `coder_retry`: 3
2. `reviewer_reject_retry`: 2
3. `levels_before_human`: 2
4. Format retries before evaluator escalation: 3

### 24.4 Batching Defaults
1. `tasks_per_batch`: 3-5
2. `commit_per_task`: true
3. `heartbeat_interval_seconds`: 300

### 24.5 Rate Limit Defaults
1. Anthropic:
   - Opus per 5h: 45
   - Sonnet per 5h: 100
   - Buffer: 15%
2. OpenAI:
   - Codex high per 3h: 30
   - Codex medium per 3h: 80
   - Buffer: 15%

### 24.6 Lessons and Validation Defaults
1. `lessons.max_active_entries`: 50
2. `lessons.compression_model`: `claude-sonnet-4.6`
3. `validation.validate_structured_output`: true
4. `validation.validate_prose_documents`: false
5. `banned_models`: `claude-haiku-*`

## 25. Canonical Artifact Templates

### 25.1 `docs/tasks.md` Task Template (Normative)
```markdown
## Task 007: Add rate limit middleware

- Status: pending | in_progress | done | failed | blocked | interrupted
- Risk: low | medium | high
- Infosec-relevant: yes | no
- Files (read): src/config.ts, src/index.ts
- Files (write): src/middleware/rateLimit.ts (new), src/index.ts (modify)
- Dependencies: Task 003, Task 005
- Acceptance criteria:
  - Middleware returns 429 for >100 req/min per IP
  - Configurable through config.ts
  - Test simulates 101 requests and validates final rejection
- Batch: 2
```

### 25.2 `docs/*.changelog.md` Entry Template
```markdown
## [ISO-8601 timestamp] Round <n> - <change title>
- Change: <what changed>
- Reason: <why changed>
- Approved by: Evaluator | Human
- Affected tasks: <list or n/a>
```

### 25.3 `meta/progress.md` Batch Interruption Template
```markdown
## Batch <id> - INTERRUPTED
- Task <id>: committed (<hash>)
- Task <id>: interrupted (stash@{n})
- Task <id>: not started
- Resume plan: include stash diff for interrupted task
```

### 25.4 `meta/PAUSED.md` Template
```markdown
# Pipeline Paused
- Timestamp: <ISO-8601>
- Reason: rate_limit_capacity_low
- Current phase: <phase>
- Current batch/task: <id>
- Estimated resume window: <time>
- Scheduler job id: <id>
```

### 25.5 `meta/CLAUDE.md` Template
```markdown
# Project Status - <project name>

## Architecture
- <key stack bullets>

## Structure
- <key directories and ownership>

## Completed
- <task ranges and test summary>

## Known issues
- <open issues>

## Important lessons
- <top operational lessons>
```

### 25.6 `logs/token-usage.jsonl` Template
```json
{"timestamp":"<ISO-8601>","agent":"evaluator","model":"opus-4.6","provider":"anthropic","input_tokens":4200,"output_tokens":890,"duration_ms":12400,"round":4,"task_id":null}
```

## 26. Event and State Catalog (Normative)
### 26.1 Phase States
1. `research_pending`
2. `research_in_progress`
3. `research_completed`
4. `prd_pending`
5. `prd_in_progress`
6. `prd_completed`
7. `tasks_pending`
8. `tasks_in_progress`
9. `tasks_completed`
10. `implementation_pending`
11. `implementation_in_progress`
12. `implementation_completed`
13. `paused`
14. `paused_pending_human`
15. `failed`
16. `escalated_to_human`

### 26.2 Task States
1. `pending`
2. `in_progress`
3. `done`
4. `failed`
5. `blocked`
6. `interrupted`

### 26.3 Router Events
1. `project_description_approved`
2. `research_complete`
3. `research_rejected`
4. `prd_complete`
5. `prd_rejected`
6. `tasks_complete`
7. `tasks_rejected`
8. `batch_started`
9. `coder_blocked`
10. `test_failed`
11. `debug_retry`
12. `reviewer_reject`
13. `infosec_reject`
14. `batch_approved`
15. `max_retries_reached`
16. `risk_high`
17. `rate_limit_pause`
18. `resume_scheduled`
19. `resume_started`
20. `crash_detected`
21. `recovery_complete`
22. `pipeline_complete`

### 26.4 Required Event Payload Fields
1. `event_id` (uuid)
2. `timestamp` (ISO-8601)
3. `round`
4. `phase`
5. `actor`
6. `risk_level`
7. `context_refs` (file paths and ids)
8. `decision` (if applicable)
9. `retry_count` (if applicable)
10. `escalation_level` (if applicable)

### 26.5 Downstream Decomposition Rule
Atomic tasks generated from this PRD must map each implementation item to one or more IDs from:
1. `FR-*`
2. `SAT-*`
3. `Event and State Catalog`
4. `Template artifacts`

This ensures every engineering task can be validated against both behavior and observable artifacts.
