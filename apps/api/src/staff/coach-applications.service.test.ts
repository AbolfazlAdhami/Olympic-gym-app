import assert from "node:assert/strict";
import { test } from "node:test";
import type { PrismaService } from "../lib/prisma.service.js";
import { CoachApplicationsService } from "./coach-applications.service.js";
import type { CoachApplicationDetailsDto } from "./dto/coach-application.dto.js";

const details: CoachApplicationDetailsDto = {
  fullName: "جواد رضایی", city: "تهران", coachingMode: "online", specialty: "بدنسازی",
  experienceYears: 2, bio: "مربی تمرین مقاومتی",
};

test("coach signup uses normalized credentials and can include certificate-free details", async () => {
  const writes: unknown[] = [];
  const prisma = { user: { create: async ({ data }: { data: { phoneE164: string; passwordHash: string; staff: unknown } }) => {
    assert.equal(data.phoneE164, "+989123456789");
    assert.match(data.passwordHash, /^scrypt:/);
    writes.push(data.staff);
  } } } as unknown as PrismaService;
  const service = new CoachApplicationsService(prisma);
  const account = { phone: "۰۹۱۲۳۴۵۶۷۸۹", password: "test-password-only" };

  await service.register(account);
  await service.register({ ...account, details });
  assert.deepEqual(writes, [
    { create: { role: "coach", approved: false } },
    { create: { role: "coach", approved: false, application: { create: { ...details, certificate: null } } } },
  ]);
});

test("a pending applicant can complete details and only an administrator can approve them", async () => {
  let approved = false;
  let application: (CoachApplicationDetailsDto & { coachId: string }) | null = null;
  const tx = {
    staffMembership: {
      async updateMany({ where, data }: { where: { userId: string; role: string; approved: boolean; application?: { isNot: null } }; data: { approved: boolean } }) {
        assert.equal(where.role, "coach");
        assert.equal(where.approved, false);
        if (where.userId !== "coach" || approved) return { count: 0 };
        if (data.approved) {
          assert.deepEqual(where.application, { isNot: null });
          if (!application) return { count: 0 };
          approved = true;
        }
        return { count: 1 };
      },
      findUnique: async ({ where }: { where: { userId: string } }) => where.userId === "coach" ? { approved, application } : null,
    },
    coachApplication: {
      upsert: async ({ create }: { create: CoachApplicationDetailsDto & { coachId: string } }) => { application = create; },
    },
  };
  const prisma = { ...tx, $transaction: (run: (transaction: typeof tx) => unknown) => run(tx) } as unknown as PrismaService;
  const service = new CoachApplicationsService(prisma);

  await assert.rejects(service.approve("coach", "coach"), { status: 403 });
  await assert.rejects(service.approve("admin", "missing"), { status: 404 });
  await assert.rejects(service.approve("admin", "coach"), { status: 409 });
  await assert.rejects(service.saveOwn("other-user", details), { status: 403 });
  await service.saveOwn("coach", details);
  assert.deepEqual(await service.readOwn("coach"), { approved: false, details: { coachId: "coach", ...details, certificate: null } });
  await service.approve("admin", "coach");
  await service.approve("admin", "coach");
  assert.equal((await service.readOwn("coach")).approved, true);
  await assert.rejects(service.saveOwn("coach", details), { status: 403 });
});
