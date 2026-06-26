---
name: REPS uploads middleware bug
description: Static /uploads/ files were blocked by auth middleware in proxy.ts, causing avatars/thumbnails to redirect to login page.
---

The middleware file is at `reps/proxy.ts` (not the standard `middleware.ts` location).

The matcher pattern originally excluded `api|_next/static|_next/image|favicon.ico|public` but NOT `uploads`. Since the protected paths list included `"/upload"`, and `/uploads/images/xxx.png` starts with `/upload`, uploaded static files got redirected to `/login?redirect=/uploads/...`.

**Fix:** Add `uploads` to the matcher exclusion:
```ts
matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public|uploads).*)"]
```

**Why:** Next.js serves `public/uploads/` as static files at `/uploads/`. Without excluding this path from the middleware matcher, every image/avatar/thumbnail request gets caught by the auth check.

**How to apply:** Any time uploaded files don't display and you see `/login?redirect=/uploads/...` in the server logs, this is the issue.
