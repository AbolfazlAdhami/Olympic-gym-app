import "dotenv/config";
import { createHash, randomBytes } from "node:crypto";
import { BadRequestException } from "@nestjs/common";
import { PrismaService } from "../src/lib/prisma.service.js";
import { normalizePhone } from "../src/utils/credentials.js";

async function main() {
  const [role, phone, ...extra] = process.argv.slice(2);
  if ((role !== "admin" && role !== "coach") || !phone || extra.length) {
    throw new BadRequestException("Usage: npm run staff:invite -w @gym-app/api -- <admin|coach> <phone>");
  }

  const phoneE164 = normalizePhone(phone);
  if (!process.env.DATABASE_URL) throw new BadRequestException("Set DATABASE_URL before creating a staff invitation.");
  const prisma = new PrismaService();
  try {
    if (await prisma.user.findUnique({ where: { phoneE164 }, select: { id: true } })) {
      throw new BadRequestException("An account already uses this phone.");
    }
    const inviteCode = randomBytes(32).toString("base64url");
    await prisma.staffInvite.create({ data: {
      codeHash: createHash("sha256").update(inviteCode).digest("hex"),
      phoneE164, role, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    } });
    process.stdout.write(`Staff invitation code (expires in 24 hours): ${inviteCode}\n`);
  } finally {
    await prisma.$disconnect();
  }
}

function failureMessage(error: unknown): string {
  if (error instanceof BadRequestException) return error.message;
  const code = error instanceof Error
    ? "code" in error ? error.code : "errorCode" in error ? error.errorCode : undefined
    : undefined;

  switch (code) {
    case "P1001":
    case "ECONNREFUSED":
    case "EPERM":
    case "EACCES":
      return `Could not connect to PostgreSQL (${code}). Check DATABASE_URL and run the command from a shell that can reach the database.`;
    case "P1000":
      return "PostgreSQL rejected the configured credentials. Check DATABASE_URL.";
    case "P2021":
    case "P2022":
      return "The required database tables or columns are missing. Review and apply the staff schema upgrade in the API README.";
    default:
      return "Could not create the staff invitation. Check the PostgreSQL connection and staff schema.";
  }
}

main().catch((error: unknown) => {
  console.error(failureMessage(error));
  process.exitCode = 1;
});
