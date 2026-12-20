---
name: project-budgetbuddy-categorise
description: BudgetBuddy Categorise screen, first feature that writes to PocketSmith; committed on feat/categorise 20 Dec 2026, awaiting Nick's go-ahead to release
metadata:
  type: project
---

Nick asked (20 Dec 2026) for a categorise screen: by date or vendor, list or one by one, quick recommendation buttons, pushed back to PocketSmith. Built on branch `feat/categorise` in worktree `~/dev/envelope-os-categorise` (commit 60e0470), NOT released. Spec is ISC-412..440 in `docs/context/ISA.md`.

**Why:** the write goes PocketSmith first, then ledger, because the hourly sync would undo a local-only category.

**How to apply:** release needs Nick's go-ahead (merge, bump, build, restart `penny`; see [[gotcha-envelope-os-shared-checkout-concurrent-sessions]]). Still owed: ISC-430, one real filing plus undo against the live API (only a fake has been exercised), and an Interceptor pass. Build ingest changes in a worktree: `penny-sync.timer` runs `scripts/sync.ts` straight from the main checkout hourly.
