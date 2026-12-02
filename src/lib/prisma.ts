import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

function ensureVercelSqliteDb() {
  if (!process.env.VERCEL) return;
  const dbUrl = process.env.DATABASE_URL || "";
  if (!dbUrl.startsWith("file:/tmp/")) return;

  const targetPath = dbUrl.replace(/^file:/, "");
  if (!fs.existsSync(targetPath)) {
    const templatePath = path.join(process.cwd(), "prisma", "seed-template.db");
    if (fs.existsSync(templatePath)) {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.copyFileSync(templatePath, targetPath);
    }
  }
}

ensureVercelSqliteDb();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
