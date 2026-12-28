import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProfile, ProfileService } from "./profile.service.js";
import type { UsersRepository } from "./users.repository.js";
import type { PrismaService } from "../lib/prisma.service.js";

test("profile accepts only bounded fields and known training options", () => {
  const input = { name: "  جواد  ", age: 25, heightCm: 180, experience: "beginner", goal: "muscle_gain" };
  assert.equal(parseProfile(input).name, "جواد");
  for (const invalid of [
    { ...input, age: 0 },
    { ...input, heightCm: "180" },
    { ...input, goal: "treat_injury" },
    { ...input, experience: "expert" },
  ]) {
    assert.throws(() => parseProfile(invalid));
  }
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
  const input = { name: "جواد", age: 25, heightCm: 180, experience: "beginner", goal: "muscle_gain" };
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
  const prisma = {
    userProfile: {
      async upsert({ where, create }: { where: { userId: string }; create: { userId: string } }) {
        assert.equal(where.userId, create.userId);
        savedUserId = create.userId;
        return create;
      },
    },
  } as unknown as PrismaService;
  const service = new ProfileService(users, prisma);
  await service.save("account-a", { name: "جواد", age: 25, heightCm: 180, experience: "beginner", goal: "muscle_gain" });
  assert.equal(savedUserId, "account-a");
});
