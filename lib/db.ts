import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const database = globalThis as typeof globalThis & { mondegreendlePrisma?: PrismaClient };

export function getPrisma(): PrismaClient {
  if (database.mondegreendlePrisma) return database.mondegreendlePrisma;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Set DATABASE_URL to connect to the question database.");

  const adapter = new PrismaPg({
    connectionString,
    enableChannelBinding: true,
    max: 5,
    connectionTimeoutMillis: 10_000,
  });
  const prisma = new PrismaClient({ adapter });
  database.mondegreendlePrisma = prisma;
  return prisma;
}
