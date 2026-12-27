import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import type { AuthService } from "../auth/auth.service.js";
import type { CatalogService } from "../catalog/catalog.service.js";
import type { PrismaService } from "../lib/prisma.service.js";
import { StaffService } from "./staff.service.js";

function makeService(prisma: object, auth: object = {}, catalog: object = {}) {
  return new StaffService(prisma as PrismaService, auth as AuthService, catalog as CatalogService);
}

test("member credentials cannot create a staff session", async () => {
  const staff = makeService({
    staffMembership: { findUnique: async () => null },
  }, {
    authenticate: async () => ({ id: "member" }),
    issue: () => assert.fail("A non-staff account must not receive staff tokens"),
  });
  await assert.rejects(staff.login("09123456789", "test-password-only"), { status: 403 });
});

test("registration claims a phone-bound invitation once and uses its stored role", async () => {
  const code = "c".repeat(43);
  const uses: unknown[] = [];
  let claimed = false;
  const tx = {
    staffInvite: {
      findFirst({ where }: { where: { codeHash: string; phoneE164: string; expiresAt: { gt: Date }; consumedAt: null } }) {
        assert.equal(where.codeHash, createHash("sha256").update(code).digest("hex"));
        assert.equal(where.consumedAt, null);
        assert.ok(where.expiresAt.gt instanceof Date);
        return where.phoneE164 === "+989123456789" && !claimed ? { role: "coach" } : null;
      },
      updateMany() {
        claimed = true;
        return { count: 1 };
      },
    },
    user: {
      create({ data }: { data: { phoneE164: string; passwordHash: string; staff: { create: { role: string } } } }) {
        assert.match(data.passwordHash, /^scrypt:/);
        uses.push(data.staff.create.role);
      },
    },
  };
  const staff = makeService({ $transaction: (run: (transaction: typeof tx) => unknown) => run(tx) });
  const input = { phone: "09123456789", password: "test-password-only", inviteCode: code };
  await assert.rejects(staff.signup({ ...input, phone: "09123456780" }), { status: 403 });
  await staff.signup(input);
  await assert.rejects(staff.signup(input), { status: 403 });
  assert.deepEqual(uses, ["coach"]);
});

test("coaches can search and open only their own programs", async () => {
  const staff = makeService({
    staffProgram: {
      findMany({ where }: { where: { coachId?: string; title: { contains: string } } }) {
        assert.equal(where.title.contains, "توان");
        return Promise.resolve(where.coachId);
      },
      findFirst({ where }: { where: { id: string; coachId?: string } }) {
        return Promise.resolve(where.coachId === "coach-one" || !where.coachId ? { id: where.id } : null);
      },
    },
  });
  const coach = { userId: "coach-two", role: "coach" as const };
  assert.equal(await staff.listPrograms(coach, " توان "), coach.userId);
  const admin = { userId: "admin", role: "admin" as const };
  assert.equal(await staff.listPrograms(admin, " توان "), undefined);
  await assert.rejects(staff.readProgram(coach, "program"), { status: 404 });
  assert.deepEqual(await staff.readProgram(admin, "program"), { id: "program" });
});

test("saved programs use catalog names and reject a repeated exercise on the same day", async () => {
  const staff = makeService({
    staffProgram: {
      create({ data }: { data: unknown }) { return Promise.resolve(data); },
    },
  }, {}, {
    get(id: string) {
      assert.equal(id, "0001");
      return { name: "پرس سینه" };
    },
    release: () => ({ releaseId: "1".repeat(40) }),
  });
  const exercise = { exerciseId: "0001", day: 1, sets: 3, reps: 10 };
  assert.deepEqual(await staff.createProgram("coach", { title: " توان ", exercises: [exercise] }), {
    coachId: "coach", title: "توان", catalogRelease: "1".repeat(40),
    exercises: [{ ...exercise, name: "پرس سینه" }],
  });
  assert.throws(() => staff.createProgram("coach", { title: "توان", exercises: [exercise, exercise] }), { status: 400 });
});
