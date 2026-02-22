# Project Status - ClaDev Agent Pipeline

## Architecture
- Deterministic router-driven phase orchestration
- Schema-validated inter-agent contracts and review gates
- Pause/resume and recovery safety controls

## Structure
- `src/router` for orchestration core
- `src/execution`, `src/review`, `src/recovery` for delivery flow
- `src/memory` for lessons and context synthesis

## Completed
- Milestones 1-6 initial implementation

## Known issues
- Legacy repository tests outside ClaDev scope are still failing

## Important lessons
- Track every atomic task with explicit verification evidence
