# ClaDev — Change Log

All changes to this project are logged here in chronological order.

---

## 2026-02-21

### Mount Codex credentials into agent containers
- Added `~/.codex/` mount (read-write) to `src/container-runner.ts`
- Codex CLI inside containers can now authenticate via existing ChatGPT OAuth session
- Read-write mount ensures token refresh is persisted back to host automatically
- Verified: `codex login status` reports "Logged in using ChatGPT" inside container

### Install Codex CLI in agent container
- Added `@openai/codex` to global npm installs in `container/Dockerfile`
- Rebuilt container image (nanoclaw-agent:latest)
- Codex CLI (v0.104.0) is now available to Claude agents running in containers

### Remove WhatsApp and unused skills
- Deleted skill packages: `add-discord`, `add-gmail`, `add-voice-transcription`, `x-integration`
- Deleted WhatsApp source files: `src/channels/whatsapp.ts`, `src/channels/whatsapp.test.ts`, `src/whatsapp-auth.ts`
- Removed `WhatsAppChannel` import and instantiation from `src/index.ts`
- Removed `TELEGRAM_ONLY` flag from `src/config.ts` and `src/index.ts` (Telegram is now the only channel)
- Updated `syncGroupMetadata` IPC callback to a no-op (was WhatsApp-specific)
- Cleaned up WhatsApp references in comments across `src/types.ts`, `src/group-queue.ts`, `src/db.ts`
- Updated `groups/main/CLAUDE.md` and `groups/global/CLAUDE.md`: replaced WhatsApp references with Telegram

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
