---
name: REPS Admin System
description: Key decisions and quirks for the Super Admin / admin panel system built for REPS.
---

## Seeding @REPs as SUPER_ADMIN
- Cannot use plain `node` scripts with Prisma v7 — the adapter setup requires Next.js context.
- Solution: `/api/admin/init` POST route (no auth required, idempotent `updateMany`). Call it once after deploy or schema change.
- After any Prisma schema enum change (e.g. adding SUPER_ADMIN to UserRole), the workflow must be restarted so `npx prisma generate` runs and the client picks up the new enum value.

## Admin layout pattern
- All admin pages (`/admin/*`) import `AdminLayout` from `@/components/admin/AdminLayout`, NOT `AppLayout`.
- `AdminLayout` wraps `AppLayout` internally and adds the left sidebar nav + access guard.
- The access guard (checking role) lives inside `AdminLayout` — individual pages don't need their own guard.

## hasAdminAccess helper
- `hasAdminAccess(role)` in `lib/auth.ts` covers ADMIN, MODERATOR, and SUPER_ADMIN.
- Old code in moderation/reports pages checked only ADMIN and MODERATOR — must include SUPER_ADMIN.

## Audit logging
- `logAdminAction()` in `lib/admin.ts` is fire-and-forget (never throws). Call it after every admin mutation.
- Categories: USER, VIDEO, TICKET, SETTINGS, MODERATION, SYSTEM.

## Support ticket flow
- User creates ticket at `/support` → POST `/api/support`
- User views/replies at `/support/[id]` → GET/POST `/api/support/[id]`
- Admin inbox at `/admin/support` → GET/PATCH `/api/admin/support`
- Status progression: OPEN → PENDING (user replied) → ANSWERED (admin replied) → CLOSED

**Why:** Clean separation keeps user-facing routes free of admin auth checks.
