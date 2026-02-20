# ClaDev — Change Log

All changes to this project are logged here in chronological order.

---

## 2026-02-20

### Initial setup
- Installed NanoClaw as the foundation for ClaDev
- Upgraded `better-sqlite3` from `^11.8.1` to `^12.6.2` for Node.js 25.x compatibility
- Added Telegram as the sole channel (`TELEGRAM_ONLY=true`) via `/add-telegram` skill
- Removed hardcoded `ensureContainerSystemRunning()` (Apple Container function) from `src/index.ts`, replaced with correct `ensureContainerRuntimeRunning()` from `container-runtime.ts`
- Registered Telegram chat `tg:8506199516` as main group
- Set `ASSISTANT_NAME=ClaDev` in `.env` and updated trigger in database
- Updated `groups/main/CLAUDE.md` with ClaDev persona
- Updated `groups/global/CLAUDE.md` with ClaDev persona (was "Andy")
- Initialized git repository with initial commit (191 files)
- Set git identity: Aleksander Trovum Seland / aleksander.seland@gmail.com
- Created architecture report at `~/Documents/NanoClaw-Architecture-Report.md`
- Created this change log (`CHANGES.md`) and added logging directive to `CLAUDE.md`

---
