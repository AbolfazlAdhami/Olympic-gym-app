import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProfile, ProfileService, weightEntryDay } from "./profile.service.js";
import type { UsersRepository } from "./users.repository.js";
import type { PrismaService } from "../lib/prisma.service.js";

test("profile accepts only bounded fields and known training options", () => {
  const input = { name: "  جواد  ", age: 25, heightCm: 180, weightKg: 75, experience: "beginner", goal: "muscle_gain" };
  assert.equal(parseProfile(input).name, "جواد");
  for (const invalid of [
    { ...input, age: 0 },
    { ...input, heightCm: "180" },
    { ...input, weightKg: "75" },
    { ...input, weightKg: 75.5 },
    { ...input, weightKg: 401 },
    { ...input, goal: "treat_injury" },
    { ...input, experience: "expert" },
  ]) {
    assert.throws(() => parseProfile(invalid));
  }
});

test("profile writes require a whole-kilogram weight", () => {
  const input = { name: "جواد", age: 25, heightCm: 180, experience: "beginner", goal: "muscle_gain" };
  assert.throws(() => parseProfile(input), { status: 400 });
  assert.throws(() => parseProfile({ ...input, weightKg: null }), { status: 400 });
  assert.equal(parseProfile({ ...input, weightKg: 75 }).weightKg, 75);
});

test("unverified account cannot read or save a fitness profile", async () => {
  const users = {
    async findById() {
      return { id: "user-id", phoneVerifiedAt: null };
    },
  } as unknown as UsersRepository;
  const prisma = {
    userProfile: {
      async findUnique() {
        throw new Error("must not query profile");
      },
      async upsert() {
        throw new Error("must not save profile");
      },
    },
  } as unknown as PrismaService;
  const service = new ProfileService(users, prisma);
  const input = { name: "جواد", age: 25, heightCm: 180, weightKg: 75, experience: "beginner", goal: "muscle_gain" };
  await assert.rejects(service.get("user-id"), { status: 401 });
  await assert.rejects(service.save("user-id", input), { status: 401 });
});

test("verified account can save only its own profile", async () => {
  const users = {
    async findById(id: string) {
      return { id, phoneVerifiedAt: new Date() };
    },
  } as unknown as UsersRepository;
  let savedUserId: string | null = null;
  const tx = {
    userProfile: {
      async upsert({ where, create }: { where: { userId: string }; create: { userId: string; weightKg: number } }) {
        assert.equal(where.userId, create.userId);
        assert.equal(create.weightKg, 75);
        savedUserId = create.userId;
        return create;
      },
    },
    profileWeightEntry: {
      async upsert({ create }: { create: { userId: string; weightKg: number } }) {
        assert.equal(create.userId, "account-a");
        assert.equal(create.weightKg, 75);
      },
    },
  };
  const prisma = { $transaction: (run: (client: typeof tx) => unknown) => run(tx) } as unknown as PrismaService;
  const service = new ProfileService(users, prisma);
  await service.save("account-a", { name: "جواد", age: 25, heightCm: 180, weightKg: 75, experience: "beginner", goal: "muscle_gain" });
  assert.equal(savedUserId, "account-a");
});

test("weight history uses the Tehran calendar at midnight", () => {
  assert.equal(weightEntryDay(new Date("2026-12-28T20:29:59Z")).toISOString(), "2026-12-28T00:00:00.000Z");
  assert.equal(weightEntryDay(new Date("2026-12-28T20:30:00Z")).toISOString(), "2026-12-29T00:00:00.000Z");
});

test("recording weight updates the member profile and corrects today's entry in a transaction", async () => {
  const users = { async findById() { return { phoneVerifiedAt: new Date() }; } } as unknown as UsersRepository;
  const history = new Map<string, number>();
  let currentWeight = 0;
  let transactions = 0;
  const tx = {
    userProfile: {
      async updateMany({ where, data }: { where: { userId: string }; data: { weightKg: number } }) {
        if (where.userId !== "member-a") return { count: 0 };
        currentWeight = data.weightKg;
        return { count: 1 };
      },
    },
    profileWeightEntry: {
      async upsert({ where, update }: { where: { userId_day: { userId: string; day: Date } }; update: { weightKg: number } }) {
        const { userId, day } = where.userId_day;
        history.set(`${userId}:${day.toISOString()}`, update.weightKg);
      },
    },
  };
  const prisma = { async $transaction(run: (client: typeof tx) => Promise<void>) { transactions++; return run(tx); } } as unknown as PrismaService;
  const service = new ProfileService(users, prisma);
  await service.saveWeight("member-a", 78);
  await service.saveWeight("member-a", 77);
  await assert.rejects(service.saveWeight("member-b", 72), { status: 409 });
  assert.equal(transactions, 3);
  assert.equal(currentWeight, 77);
  assert.deepEqual([...history.values()], [77]);
});
