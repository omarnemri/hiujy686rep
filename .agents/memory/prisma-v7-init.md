---
name: Prisma v7 client initialization
description: How to correctly initialize PrismaClient in Prisma v7 with PostgreSQL on Replit
---

## Rule
In Prisma v7, `PrismaClient` requires the `@prisma/adapter-pg` adapter. The `datasources` constructor option is removed. The `url` field is NOT allowed in `schema.prisma` datasource block.

## How to apply

**schema.prisma datasource:**
```prisma
datasource db {
  provider = "postgresql"
  // NO url field here — this causes P1012 validation error in v7
}
```

**prisma.config.ts (for CLI commands like db push, generate):**
```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: { url: process.env["DATABASE_URL"] },
});
```

**lib/db.ts (runtime PrismaClient):**
```ts
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}
```

**Why:** Prisma v7 removed the `datasources` constructor option and the `url` field in schema.prisma. The CLI reads from `prisma.config.ts`; the runtime client requires an explicit adapter.

**Replit note:** The real Postgres URL on Replit is `postgresql://postgres:password@helium/heliumdb?sslmode=disable` — available in the environment as `DATABASE_URL`. The `prisma+postgres://` URL (from the .env created by Replit's DB integration) only works for the Prisma CLI, NOT for the runtime PrismaClient.
