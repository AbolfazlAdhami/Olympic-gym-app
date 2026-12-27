import "dotenv/config";
import { createHash, randomBytes } from "node:crypto";
import { PrismaService } from "../src/lib/prisma.service.js";
import { normalizePhone } from "../src/utils/credentials.js";

async function main() {
  const [role, phone, ...extra] = process.argv.slice(2);
  if ((role !== "admin" && role !== "coach") || !phone || extra.length) {
    throw new Error("Usage: npm run staff:invite -w @gym-app/api -- <admin|coach> <phone>");
  }

  const phoneE164 = normalizePhone(phone);
  const prisma = new PrismaService();
  try {
    if (await prisma.user.findUnique({ where: { phoneE164 }, select: { id: true } })) {
      throw new Error("An account already uses this phone");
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

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message.split("\n")[0] : "Could not create staff invitation");
  process.exitCode = 1;
});
