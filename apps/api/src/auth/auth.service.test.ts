import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { AuthService } from "./auth.service.js";
import type { UsersRepository } from "../users/users.repository.js";
import type { PrismaService } from "../lib/prisma.service.js";

const digest = (token: string): string => createHash("sha256").update(token).digest("hex");

test("signup creates an unverified account; refresh rotates tokens and logout revokes access", async () => {
  const sessions: Array<{ userId: string; accessHash: string; refreshHash: string; accessExpiresAt: Date; refreshExpiresAt: Date; revokedAt: Date | null }> = [];
  const account = { id: "00000000-0000-0000-0000-000000000001", phoneE164: "+989123456789", phoneVerifiedAt: null,
    passwordHash: "", createdAt: new Date(), updatedAt: new Date() };
  const users = {
    async create(phoneE164: string, passwordHash: string, session: typeof sessions[number]) {
      assert.equal(phoneE164, account.phoneE164);
      account.passwordHash = passwordHash;
      sessions.push({ ...session, userId: account.id, revokedAt: null });
      return account;
    },
    async findByPhone(phone: string) { return phone === account.phoneE164 ? account : null; },
    async findById(id: string) { return id === account.id ? account : null; },
  } as unknown as UsersRepository;
  const prisma = { authSession: {
    async create({ data }: { data: typeof sessions[number] }) { sessions.push({ ...data, revokedAt: null }); },
    async updateMany({ where, data }: { where: { refreshHash?: string; accessHash?: string }; data: Partial<typeof sessions[number]> }) {
      const session = sessions.find(item => (where.refreshHash ? item.refreshHash === where.refreshHash : item.accessHash === where.accessHash) && !item.revokedAt);
      if (!session) return { count: 0 };
      Object.assign(session, data);
      return { count: 1 };
    },
    async findFirst({ where }: { where: { accessHash: string } }) {
      return sessions.find(item => item.accessHash === where.accessHash && !item.revokedAt) ?? null;
    },
  } } as unknown as PrismaService;
  const auth = new AuthService(users, prisma);
  const created = await auth.signup("۰۹۱۲۳۴۵۶۷۸۹", "a-long-unique-password");
  assert.equal(created.user.phoneVerifiedAt, null);
  assert.equal("passwordHash" in created.user, false);
  assert.equal(sessions[0].refreshHash, digest(created.refreshToken));
  await assert.rejects(auth.login("09123456789", "wrong-password-123"));
  const loggedIn = await auth.login("09123456789", "a-long-unique-password");
  assert.notEqual(loggedIn.accessToken, created.accessToken);
  const rotated = await auth.refresh(created.refreshToken);
  await assert.rejects(auth.refresh(created.refreshToken), { status: 401 });
  assert.equal((await auth.userForAccess(rotated.accessToken)).id, account.id);
  await auth.logout(rotated.refreshToken);
  await assert.rejects(auth.userForAccess(rotated.accessToken), { status: 401 });
  await assert.rejects(auth.refresh(rotated.refreshToken), { status: 401 });
});
