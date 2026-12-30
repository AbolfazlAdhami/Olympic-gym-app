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

test("coach credentials issue a session with the stored coach role", async () => {
  const issued = { accessToken: "test-access", refreshToken: "test-refresh", expiresIn: 1800 };
  const coachId = "coach-one";
  const staff = makeService({
    staffMembership: {
      async findUnique({ where }: { where: { userId: string } }) {
        assert.equal(where.userId, coachId);
        return { userId: coachId, role: "coach", approved: true };
      },
    },
  }, {
    async authenticate(phone: string, password: string) {
      assert.equal(phone, "09123456789");
      assert.equal(password, "test-password-only");
      return { id: coachId };
    },
    async issue(userId: string) {
      assert.equal(userId, coachId);
      return issued;
    },
  });
  assert.deepEqual(await staff.login("09123456789", "test-password-only"), {
    role: "coach", ...issued,
  });
});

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
      create({ data }: { data: { phoneE164: string; passwordHash: string; staff: { create: { role: string; approved: boolean } } } }) {
        assert.match(data.passwordHash, /^scrypt:/);
        uses.push(data.staff.create);
      },
    },
  };
  const staff = makeService({ $transaction: (run: (transaction: typeof tx) => unknown) => run(tx) });
  const input = { phone: "09123456789", password: "test-password-only", inviteCode: code };
  await assert.rejects(staff.signup({ ...input, phone: "09123456780" }), { status: 403 });
  await staff.signup(input);
  await assert.rejects(staff.signup(input), { status: 403 });
  assert.deepEqual(uses, [{ role: "coach", approved: false }]);
});

test("coaches can search and open only their own programs", async () => {
  const first = { id: "program-one", coachId: "coach-one", title: "توان ۱" };
  const second = { id: "program-two", coachId: "coach-two", title: "توان ۲" };
  const programs = [first, second];
  const staff = makeService({
    staffProgram: {
      findMany({ where, skip, take }: { where: { coachId?: string; title: { contains: string } }; skip: number; take: number }) {
        const matches = programs.filter(program =>
          (!where.coachId || program.coachId === where.coachId) && program.title.includes(where.title.contains),
        );
        return Promise.resolve(matches.slice(skip, skip + take));
      },
      findFirst({ where }: { where: { id: string; coachId?: string } }) {
        return Promise.resolve(programs.find(program =>
          program.id === where.id && (!where.coachId || program.coachId === where.coachId),
        ) ?? null);
      },
    },
  });
  const coachOne = { userId: "coach-one", role: "coach" as const };
  const coachTwo = { userId: "coach-two", role: "coach" as const };
  const admin = { userId: "admin", role: "admin" as const };
  assert.deepEqual(await staff.listPrograms(coachOne, { q: " توان " }), [first]);
  assert.deepEqual(await staff.listPrograms(coachTwo, { q: "توان", limit: 1 }), [second]);
  assert.deepEqual(await staff.listPrograms(coachOne, { offset: 1, limit: 1 }), []);
  assert.deepEqual(await staff.listPrograms(admin, { q: "توان" }), [first, second]);
  assert.deepEqual(await staff.listPrograms(admin, { q: "توان", offset: 1, limit: 1 }), [second]);
  assert.deepEqual(await staff.readProgram(coachOne, first.id), first);
  await assert.rejects(staff.readProgram(coachOne, second.id), { status: 404 });
  await assert.rejects(staff.readProgram(coachTwo, first.id), { status: 404 });
  assert.deepEqual(await staff.readProgram(admin, first.id), first);
  assert.deepEqual(await staff.readProgram(admin, second.id), second);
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

test("account directories are role-scoped and select only directory fields", async () => {
  const queries: unknown[] = [];
  const staff = makeService({ user: { async findMany(query: unknown) {
    queries.push(query);
    return [{ id: "student", phoneE164: "+989123456789", profile: { name: "شاگرد" }, staff: null }];
  } } });
  const coach = { userId: "coach-one", role: "coach" as const };
  const admin = { userId: "admin", role: "admin" as const };
  assert.throws(() => staff.listAccounts(coach, {}), { status: 403 });
  assert.throws(() => staff.listStudents(admin, {}), { status: 403 });
  assert.deepEqual(await staff.listStudents(coach, { offset: 20, limit: 21 }), [
    { id: "student", phone: "+989123456789", name: "شاگرد", role: "member" },
  ]);
  assert.deepEqual(queries[0], {
    where: { staff: { is: null }, coachAssignments: { some: { coachId: "coach-one" } } }, skip: 20, take: 21,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, phoneE164: true, profile: { select: { name: true } }, staff: { select: { role: true } } },
  });
  await staff.listAccounts(admin, {}, true);
  assert.deepEqual((queries[1] as { where: unknown }).where, { staff: { is: { role: "coach", approved: true } } });
});

test("coach registration stays pending until an administrator approves it", async () => {
  let approved = false;
  const staff = makeService({
    user: { create: async ({ data }: { data: { phoneE164: string; staff: { create: unknown } } }) => {
      assert.equal(data.phoneE164, "+989123456789");
      assert.deepEqual(data.staff.create, { role: "coach", approved: false });
    } },
    staffMembership: {
      findUnique: async () => ({ userId: "coach", role: "coach", approved }),
      updateMany: async ({ where, data }: { where: unknown; data: { approved: boolean } }) => {
        assert.deepEqual(where, { userId: "coach", role: "coach" });
        approved = data.approved;
        return { count: 1 };
      },
    },
  }, { authenticate: async () => ({ id: "coach" }), issue: async () => {
    assert.ok(approved);
    return { accessToken: "test-access" };
  } });

  await staff.registerCoach("09123456789", "test-password-only");
  await assert.rejects(staff.login("09123456789", "test-password-only"), { status: 409 });
  await assert.rejects(staff.member("coach"), { status: 403 });
  await assert.rejects(staff.approveCoach({ role: "coach" }, "coach"), { status: 403 });
  await staff.approveCoach({ role: "admin" }, "coach");
  assert.equal((await staff.member("coach")).role, "coach");
  assert.deepEqual(await staff.login("09123456789", "test-password-only"), { role: "coach", accessToken: "test-access" });
});

test("only administrators can add or remove a coach assignment for a member", async () => {
  const writes: unknown[] = [];
  const tx = {
    staffMembership: { findFirst: async () => ({ userId: "coach" }) },
    user: { findFirst: async ({ where }: { where: { phoneE164: string; staff: { is: null } } }) => {
      assert.deepEqual(where.staff, { is: null });
      return where.phoneE164 === "+989123456780" ? { id: "student" } : null;
    } },
    coachStudent: {
      createMany: async (operation: unknown) => { writes.push(operation); },
      deleteMany: async (operation: unknown) => { writes.push(operation); },
    },
  };
  const staff = makeService({ $transaction: (run: (transaction: typeof tx) => unknown) => run(tx) });
  const input = { coachPhone: "09123456789", studentPhone: "۰۹۱۲۳۴۵۶۷۸۰", assigned: true };
  await assert.rejects(staff.setCoachStudent({ role: "coach" }, input), { status: 403 });
  await assert.rejects(staff.setCoachStudent({ role: "admin" }, { ...input, studentPhone: input.coachPhone }), { status: 404 });
  await staff.setCoachStudent({ role: "admin" }, input);
  await staff.setCoachStudent({ role: "admin" }, { ...input, assigned: false });
  assert.deepEqual(writes, [
    { data: [{ coachId: "coach", studentId: "student" }], skipDuplicates: true },
    { where: { coachId: "coach", studentId: "student" } },
  ]);
});
