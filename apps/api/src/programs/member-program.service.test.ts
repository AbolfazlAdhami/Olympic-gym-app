import assert from "node:assert/strict";
import { test } from "node:test";
import { CatalogService } from "../catalog/catalog.service.js";
import { createApiValidationPipe } from "../common/pipes/api-validation.pipe.js";
import type { PrismaService } from "../lib/prisma.service.js";
import type { PublicUser } from "../users/user.model.js";
import { MemberProgramController } from "./member-program.controller.js";
import { MemberProgramService } from "./member-program.service.js";
import { ProgramDraftDto } from "./program.dto.js";

const input = { title: "  برنامهٔ هفته  ", exercises: [{ exerciseId: "0001", day: 1, sets: 3, reps: 10 }] };

function member(id: string, phoneVerifiedAt: Date | null = new Date()): PublicUser {
  return { id, phoneE164: "+989120000000", createdAt: new Date(), updatedAt: new Date(), phoneVerifiedAt };
}

function fixture() {
  const stored = new Map<string, { userId: string; title: string; exercises: unknown; catalogRelease: string }>();
  const prisma = {
    userProfile: {
      async findUnique({ where }: { where: { userId: string } }) {
        return { weightKg: where.userId === "no-weight" ? null : 75 };
      },
    },
    memberProgram: {
      async findUnique({ where }: { where: { userId: string } }) { return stored.get(where.userId) ?? null; },
      async upsert(args: { where: { userId: string }; create: NonNullable<ReturnType<typeof stored.get>>; update: Omit<NonNullable<ReturnType<typeof stored.get>>, "userId"> }) {
        assert.equal(args.create.userId, args.where.userId);
        const previous = stored.get(args.where.userId);
        const next = previous ? { ...previous, ...args.update } : args.create;
        stored.set(args.where.userId, next);
        return next;
      },
    },
  } as unknown as PrismaService;
  const catalog = new CatalogService();
  return { controller: new MemberProgramController(new MemberProgramService(prisma, catalog)), catalog, stored };
}

test("a verified member can reopen and update their own program while another member sees an empty account", async () => {
  const { controller, catalog, stored } = fixture();
  const first = { user: member("first") };
  const second = { user: member("second") };

  assert.equal(await controller.get(first), null);
  const created = await controller.save(first, input);
  assert.equal(created.title, "برنامهٔ هفته");
  assert.deepEqual(created.exercises, [{ ...input.exercises[0], name: catalog.get("0001").name }]);
  assert.equal(await controller.get(second), null);
  await controller.save(first, { ...input, title: "نسخهٔ جدید" });
  assert.equal((await controller.get(first))?.title, "نسخهٔ جدید");
  assert.equal(stored.size, 1);
});

test("rejects unverified accounts, missing catalog exercises, and duplicate days before writing", async () => {
  const { controller, stored } = fixture();
  const unverified = { user: member("member", null) };
  assert.throws(() => controller.get({}), { status: 401 });
  assert.throws(() => controller.get(unverified), { status: 403 });
  assert.throws(() => controller.save(unverified, input), { status: 403 });

  const verified = { user: member("member") };
  await assert.rejects(controller.save(verified, { ...input, exercises: [input.exercises[0], input.exercises[0]] }), { status: 400 });
  await assert.rejects(controller.save(verified, { ...input, exercises: [{ ...input.exercises[0], exerciseId: "9999" }] }), { status: 404 });
  assert.equal(stored.size, 0);
});

test("saving a program requires a profile weight and existing programs stay readable", async () => {
  const { controller, stored } = fixture();
  const account = { user: member("no-weight") };
  stored.set("no-weight", { userId: "no-weight", ...input, catalogRelease: "release" });
  assert.equal((await controller.get(account))?.title, input.title);
  await assert.rejects(controller.save(account, { ...input, title: "replacement" }), { status: 409 });
  assert.equal(stored.get("no-weight")?.title, input.title);
});

test("program DTO rejects injected ownership, noninteger repetitions and out-of-range days", async () => {
  const pipe = createApiValidationPipe();
  const validate = (body: unknown) => pipe.transform(body, { type: "body", metatype: ProgramDraftDto });
  assert.equal((await validate(input)).exercises[0].sets, 3);

  for (const body of [
    { ...input, userId: "somebody-else" },
    { ...input, exercises: [{ ...input.exercises[0], reps: "10" }] },
    { ...input, exercises: [{ ...input.exercises[0], day: 8 }] },
    { ...input, exercises: [] },
  ]) {
    await assert.rejects(validate(body), { status: 400 });
  }
});
