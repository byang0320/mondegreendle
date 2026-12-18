import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Client generation can run without database credentials.
  datasource: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DIRECT_URL },
});
