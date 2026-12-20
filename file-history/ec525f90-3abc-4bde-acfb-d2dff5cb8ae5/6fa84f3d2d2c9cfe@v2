---
name: project-service-summary-fire-danger
description: "LSV Service Summary PR #8 (9 Dec 2026) adds BoM district fire danger ratings (IDV18555) to the job, Weather sheet and Word exports; also Dave Potter never signed in"
metadata:
  node_type: memory
  type: project
  originSessionId: ec525f90-3abc-4bde-acfb-d2dff5cb8ae5
  modified: 2026-12-09T07:12:31.601Z
---

PR #8 on nicholas-wood/lsv-service-summary (branch feat/fire-danger-ratings), opened 9 Dec 2026, CI green, awaiting Nick's merge, then the release-please PR, then deploy.

- Source: BoM FTP `IDV18555.xml`, the same table as bom.gov.au/vic/forecasts/fire-danger-ratings.shtml, which the summary's table cites. LSV staff call it "the CFA website"; the ratings are the same AFDRS ones. Total Fire Bans are NOT in it, and CFA's district RSS returned an empty channel, so TFBs stay typed by hand.
- Stored in `config/fireDanger`, not on `weather/<date>`, because the page saves weather docs whole (setDoc, no merge) and would wipe extra fields. No rules change was needed.
- The Word templates have only the heading and "Information extracted from" line; the table was hand-filled in Chrystal Gillham's 8 Dec export. The export now builds it.
- PR also pins websocket-driver 0.8.3 (bun audit was failing main).
- Owed after deploy: open a real .docx in Word (no Word renderer on Linux), and confirm logs show `fire=9 districts` after a scheduled run.

**Why:** Nick asked 9 Dec to match the 8 Dec summary's fire danger table.
**How to apply:** If resumed, check PR #8's state first; don't push to main ([[feedback-release-flow-prs-not-pushes]]).

Sign-in check, 9 Dec: david.potter@lsv.com.au (uid 6y4KUIOE…) was granted poc_oss member through the hub on 4 Dec, 1:37 pm AEDT. He has no sign-in logged anywhere in lsv-poc since then, the account has no lastLoginAt, and its email is unverified. The tool for checking this is the identitytoolkit `accounts:batchGet` call plus the `auth.signin_*` log events in [[project-lsv-poc-platform]]. gh on the Mac needs `GH_TOKEN=$(cat ~/.gh-token)`.
