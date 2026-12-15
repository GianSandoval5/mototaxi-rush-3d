# v0.19 — Release candidate checklist
No deployment until quality gates are complete. Production remains unchanged.
## Executed in isolated JavaScript (not Node)
- Baseline 79c86341: 16 existing test callbacks, 235 assertions, including deterministic replay in three circuits. PWA filesystem test excluded.
- Keyboard regression: 13 assertions against the modified source with DOM stubs.
## Required before v1.0
- Cloud Shell, repository root: `git pull --ff-only origin main`, `npm test`, `npm run build:hosting`. Inspect dist; no server directory or credentials.
- Firestore emulator: owner vs other UID for records, garage, shifts, activity, submissions; invalid data rejected; leaderboard client writes denied; lobby cap, host-only start, state ownership and rate limit, room expiry.
- iPhone Safari and Android Chrome: start/finish, touch combinations, garage, 3 circuits, passengers, account switching, offline after installation and update.
- Two authenticated accounts: create/join/start room, position updates, departure and final state. Race is casual and client-authoritative.
- Operator: pending/verified/rejected, duplicate retry, best time only, no ranking writes from browser. No automated processing or bot detection yet.
- Check FPS on actual devices and memory over multiple races.
- Deploy rules and Hosting only after successful verification and user decision.
