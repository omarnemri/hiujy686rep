---
name: REPS platform stack and environment quirks
description: Stack details and key quirks for the REPS video-sharing platform project
---

## Stack
- Next.js 16.2.9 (Turbopack), TypeScript, Tailwind CSS v4
- Prisma v7.8.0 + @prisma/adapter-pg + PostgreSQL (heliumdb at helium host)
- Auth: HTTP-only cookie `reps-token` with JWT (30d expiry)
- File storage: local `public/uploads/videos` and `public/uploads/images`
- Port: 5000 (Replit webview requires port 5000)

## Key quirks
- **proxy.ts**: Next.js 16 uses `proxy.ts` (not `middleware.ts`). Export function must be named `proxy` (not `middleware`).
- **allowedDevOrigins**: Must include `*.replit.dev` and `*.kirk.replit.dev` in `next.config.ts` to prevent cross-origin HMR blocking.
- **serverExternalPackages**: `["bcryptjs", "@prisma/client", "@prisma/adapter-pg"]` required in next.config.ts.
- **Login API**: field is `emailOrUsername` (not `email`) in the POST body.
- **Test accounts**: admin@reps.tv / admin123456, techwave@reps.tv / password123, gamerpro@reps.tv / password123, creativecode@reps.tv / password123.
- **DB seeded**: 12 sample videos across Technology, Gaming, Education, Entertainment categories.
