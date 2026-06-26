# Objective
Build comprehensive Super Admin system for REPS platform.

# Tasks

### T001: Schema + DB migration
- Add SUPER_ADMIN to UserRole enum
- Add SupportTicket, TicketMessage, AdminLog, PlatformSetting models
- Push schema to DB
- Seed @REPs as SUPER_ADMIN

### T002: Auth + admin utilities
- Update lib/auth.ts (isSuperAdmin, isAdmin covers SUPER_ADMIN)
- Create lib/admin.ts (logAdminAction utility)

### T003: Admin API routes
- Update /api/admin/users (SUPER_ADMIN checks, more actions)
- Create /api/admin/users/[id] (edit, delete, ban, sessions, verify)
- Update /api/admin/videos (edit title/visibility/delete)
- Create /api/admin/audit (audit log)
- Create /api/admin/settings (platform settings CRUD)
- Create /api/admin/support (admin ticket inbox)

### T004: Support ticket APIs
- Create /api/support (create ticket)
- Create /api/support/[id] (view/reply to ticket)

### T005: Admin UI components
- Create components/admin/AdminLayout.tsx (sidebar + shell)

### T006: Admin pages
- Update /admin/page.tsx (enhanced dashboard)
- Update /admin/users/page.tsx (enhanced management)
- Create /admin/users/[id]/page.tsx (user detail)
- Update /admin/videos/page.tsx (edit/delete actions)
- Create /admin/support/page.tsx (ticket inbox)
- Create /admin/settings/page.tsx (platform settings)
- Create /admin/audit/page.tsx (audit log)

### T007: User-facing support pages
- Create /support/page.tsx (help center + ticket creation)
- Create /support/[id]/page.tsx (ticket conversation)

### T008: Sidebar link + verification
- Add Admin Panel link to Sidebar.tsx for admins
- Add Support link to Sidebar.tsx for all users
