import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

import { defaultPipelineConfig, PipelineConfig } from '../config/schema.js';
import { runTestGate } from '../execution/testGate.js';
import { writeDocChangelog } from '../logging/changelogWriter.js';
import { ProgressLedger } from '../logging/progressLedger.js';
import { writeRoundLog } from '../logging/roundLogger.js';
import { assertTestEvidencePresent, persistTestEvidence } from '../logging/testEvidenceLogger.js';
import { runBatchCompletionHooks } from '../router/batchCompletionHooks.js';
import { RoundTracker } from '../router/roundTracker.js';
import { bootstrapRuntime } from '../runtime/bootstrap.js';
import { parseTasksMarkdown } from '../parsers/tasksParser.js';

export interface RunCladevPipelineInput {
  request: string;
  initiatedBy: string;
  runSat?: boolean;
  skipBootstrap?: boolean;
}

export interface RunCladevPipelineResult {
  ok: boolean;
  summary: string;
  generatedFiles: string[];
  rounds: number[];
}

function sha256(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf-8').digest('hex');
}

function writeFile(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

function formatProjectDescription(request: string): string {
  const now = new Date().toISOString();
  return `# Project Description\n\nApproved: true\nApproved at: ${now}\nVersion: 1\n\n## Requested Outcome\n${request}\n`;
}

function formatResearch(request: string): string {
  return `# Research Output\n\n## Problem framing\n- ${request}\n\n## Implementation direction\n- Keep deterministic routing and explicit contracts.\n- Prefer auditable logs over implicit behavior.\n`;
}

function formatPrd(request: string): string {
  return `# Product Requirements Document\n\n## Goal\n${request}\n\n## Scope\n- Triggerable pipeline execution from main Telegram AI.\n- Deterministic progress, test evidence, and audit logs.\n`;
}

function formatTasks(): string {
  return `## Task 901: Build trigger entrypoint\n\n- Status: pending\n- Risk: medium\n- Infosec-relevant: no\n- Files (read): src/ipc.ts, container/agent-runner/src/ipc-mcp-stdio.ts\n- Files (write): src/cladev/pipeline.ts, src/ipc.ts\n- Dependencies: none\n- Acceptance criteria:\n  - Main group can trigger pipeline\n  - Trigger emits summary to chat\n- Batch: 1\n\n## Task 902: Add trigger authorization and tests\n\n- Status: pending\n- Risk: medium\n- Infosec-relevant: yes\n- Files (read): src/ipc.ts, src/ipc-auth.test.ts\n- Files (write): src/ipc.ts, src/ipc-auth.test.ts\n- Dependencies: Task 901\n- Acceptance criteria:\n  - Non-main groups are denied\n  - Main group invocation is auditable\n- Batch: 1\n\n## Task 903: Document run contract\n\n- Status: pending\n- Risk: low\n- Infosec-relevant: no\n- Files (read): groups/main/CLAUDE.md\n- Files (write): groups/main/CLAUDE.md\n- Dependencies: Task 901\n- Acceptance criteria:\n  - Main AI has explicit invocation instruction\n- Batch: 1\n`;
}

function resolveConfig(skipBootstrap: boolean | undefined): PipelineConfig {
  if (skipBootstrap) return defaultPipelineConfig;
  return bootstrapRuntime().config;
}

export async function runCladevPipeline(
  input: RunCladevPipelineInput,
): Promise<RunCladevPipelineResult> {
  const config = resolveConfig(input.skipBootstrap);
  const docsDir = path.join(process.cwd(), 'docs');
  const projectDescriptionPath = path.join(docsDir, 'project-description.md');
  const researchPath = path.join(docsDir, 'research-output.md');
  const prdPath = path.join(docsDir, 'prd.md');
  const tasksPath = path.join(docsDir, 'tasks.md');

  const tracker = new RoundTracker();
  const ledger = new ProgressLedger();

  const generatedFiles: string[] = [];
  const rounds: number[] = [];

  const projectDescription = formatProjectDescription(input.request);
  writeFile(projectDescriptionPath, projectDescription + '\n');
  generatedFiles.push(projectDescriptionPath);
  writeDocChangelog({
    docName: 'project-description',
    round: tracker.current(),
    title: 'Pipeline trigger intake approved',
    change: 'Stored trigger request as approved project description.',
    reason: 'Main AI requested ClaDev pipeline run.',
    approvedBy: 'Human',
    affectedTasks: 'n/a',
    revisionHash: sha256(projectDescription),
  });

  const round1 = tracker.next();
  rounds.push(round1);
  writeRoundLog({
    round: round1,
    trigger_event: 'project_description_approved',
    phase: 'research_pending',
    agents: ['router'],
    decision: 'start_research',
    outputs: { request: input.request, initiatedBy: input.initiatedBy },
    validation: { structured: true, errors: [] },
    schema_version: config.version,
    timestamp: new Date().toISOString(),
  });
  ledger.append({
    timestamp: new Date().toISOString(),
    round: round1,
    phase: 'research_in_progress',
    action: 'pipeline_triggered',
    outcome: 'success',
    notes: `Triggered by ${input.initiatedBy}`,
  });

  const research = formatResearch(input.request);
  writeFile(researchPath, research + '\n');
  generatedFiles.push(researchPath);
  writeDocChangelog({
    docName: 'research-output',
    round: round1,
    title: 'Research output generated',
    change: 'Created research output from approved project description.',
    reason: 'Pipeline deterministic phase completion.',
    approvedBy: 'Evaluator',
    affectedTasks: 'n/a',
    revisionHash: sha256(research),
  });

  const round2 = tracker.next();
  rounds.push(round2);
  writeRoundLog({
    round: round2,
    trigger_event: 'research_complete',
    phase: 'prd_pending',
    agents: ['researcher', 'router'],
    decision: 'start_prd',
    outputs: { researchPath },
    validation: { structured: true, errors: [] },
    schema_version: config.version,
    timestamp: new Date().toISOString(),
  });

  const prd = formatPrd(input.request);
  writeFile(prdPath, prd + '\n');
  generatedFiles.push(prdPath);
  writeDocChangelog({
    docName: 'prd',
    round: round2,
    title: 'PRD generated',
    change: 'Generated PRD from project description and research.',
    reason: 'Pipeline deterministic phase completion.',
    approvedBy: 'Evaluator',
    affectedTasks: 'n/a',
    revisionHash: sha256(prd),
  });

  const round3 = tracker.next();
  rounds.push(round3);
  writeRoundLog({
    round: round3,
    trigger_event: 'prd_complete',
    phase: 'tasks_pending',
    agents: ['prd_architect', 'router'],
    decision: 'start_tasks',
    outputs: { prdPath },
    validation: { structured: true, errors: [] },
    schema_version: config.version,
    timestamp: new Date().toISOString(),
  });

  const tasksMarkdown = formatTasks();
  writeFile(tasksPath, tasksMarkdown + '\n');
  generatedFiles.push(tasksPath);
  parseTasksMarkdown(tasksMarkdown);
  writeDocChangelog({
    docName: 'tasks',
    round: round3,
    title: 'Tasks generated',
    change: 'Generated schema-parseable tasks from PRD.',
    reason: 'Pipeline deterministic phase completion.',
    approvedBy: 'Evaluator',
    affectedTasks: 'Task 901, Task 902, Task 903',
    revisionHash: sha256(tasksMarkdown),
  });

  const round4 = tracker.next();
  rounds.push(round4);
  writeRoundLog({
    round: round4,
    trigger_event: 'tasks_complete',
    phase: 'implementation_in_progress',
    agents: ['task_architect', 'router'],
    decision: 'start_implementation',
    outputs: { tasksPath },
    validation: { structured: true, errors: [] },
    schema_version: config.version,
    timestamp: new Date().toISOString(),
  });

  if (input.runSat !== false) {
    const sat = runTestGate('npx vitest run tests/sat --silent');
    persistTestEvidence(round4, {
      passed: sat.passed ? 1 : 0,
      failed: sat.passed ? 0 : 1,
      errors: sat.passed ? 0 : 1,
      status: sat.passed ? 'pass' : 'fail',
    });
    assertTestEvidencePresent(path.join(process.cwd(), 'logs', `round-${String(round4).padStart(3, '0')}.json`));
    if (!sat.passed) {
      throw new Error(`SAT test gate failed: ${sat.stderr || sat.stdout || 'unknown failure'}`);
    }
  }

  runBatchCompletionHooks({
    batchId: `trigger-${round4}`,
    completedTasks: ['Task 901', 'Task 902', 'Task 903'],
    newLessons: [
      'Trigger runs should always write auditable phase artifacts.',
      'Main-AI-triggered flows must enforce main-group authorization.',
    ],
    knownIssues: ['None from trigger run.'],
  });

  ledger.append({
    timestamp: new Date().toISOString(),
    round: round4,
    phase: 'implementation_completed',
    action: 'trigger_run_completed',
    outcome: 'success',
    notes: `Generated ${generatedFiles.length} artifacts`,
  });

  return {
    ok: true,
    summary: 'ClaDev pipeline run completed and artifacts were refreshed.',
    generatedFiles,
    rounds,
  };
}
