# ClaDev Rollback Playbook

## Routing Rollback
- Revert latest router state-machine and dispatcher commits.
- Restore previous `meta/progress.md` checkpoint.
- Re-run deterministic transition tests before resume.

## Pause/Resume Rollback
- Remove stale `meta/PAUSED.md` if resume path is invalid.
- Cancel scheduled resume jobs and re-schedule from last known checkpoint.
- Validate `resumeFromProgress` and integrity checks before restart.

## Recovery Rollback
- Inspect interruption stash references and round evidence.
- Reconcile commit count vs completed task count.
- Mark unfinished tasks as `interrupted` and resume with stash diff context.
