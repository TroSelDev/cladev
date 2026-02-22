# ClaDev Runtime Dependencies

Required runtime dependencies for the autonomous pipeline:

- `execa`: reliable subprocess execution wrapper
- `p-queue`: bounded queue/concurrency management
- `date-fns`: deterministic date/time handling
- `diff`: change diffing support for validation and escalation context

Startup checks in `src/runtime/dependencyChecks.ts` enforce presence before pipeline boot.
