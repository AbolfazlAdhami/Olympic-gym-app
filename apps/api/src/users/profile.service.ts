import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { PROFILE_WEIGHT_KG, type WeightProgress } from "@gym-app/shared";
import type { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../lib/prisma.service.js";
import { UsersRepository } from "./users.repository.js";

const experiences = ["beginner", "intermediate", "advanced"] as const;
const goals = ["muscle_gain", "fat_loss", "strength", "general_fitness"] as const;

const weighInDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" });

export function weightEntryDay(now: Date): Date {
  const parts = Object.fromEntries(weighInDate.formatToParts(now).map(({ type, value }) => [type, value]));
  return new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`);
}

async function recordWeight(tx: Prisma.TransactionClient, userId: string, weightKg: number, day: Date) {
  await tx.profileWeightEntry.upsert({
    where: { userId_day: { userId, day } },
    create: { userId, day, weightKg },
    update: { weightKg },
  });
}

interface ProfileInput {
  name: string;
  age: number;
  heightCm: number;
  weightKg?: number | null;
  experience: (typeof experiences)[number];
  goal: (typeof goals)[number];
}

export function parseProfile(value: unknown): ProfileInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new BadRequestException("Invalid profile");
  const record = value as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const { weightKg } = record;
  if (weightKg !== undefined && weightKg !== null && (typeof weightKg !== "number" || !Number.isInteger(weightKg)
    || weightKg < PROFILE_WEIGHT_KG.min || weightKg > PROFILE_WEIGHT_KG.max)) {
    throw new BadRequestException("Invalid profile weight");
  }
  if (
    name.length < 2 ||
    name.length > 60 ||
    !Number.isInteger(record.age) ||
    (record.age as number) < 16 ||
    (record.age as number) > 100 ||
    !Number.isInteger(record.heightCm) ||
    (record.heightCm as number) < 100 ||
    (record.heightCm as number) > 250 ||
    !experiences.includes(record.experience as (typeof experiences)[number]) ||
    !goals.includes(record.goal as (typeof goals)[number])
  ) {
    throw new BadRequestException("Invalid profile fields");
  }
  return {
    name,
    age: record.age as number,
    heightCm: record.heightCm as number,
    ...(weightKg === undefined ? {} : { weightKg }),
    experience: record.experience as ProfileInput["experience"],
    goal: record.goal as ProfileInput["goal"],
  };
}

@Injectable()
export class ProfileService {
  constructor(
    private readonly users: UsersRepository,
    private readonly prisma: PrismaService,
  ) {}

  async get(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundException();
    if (!user.phoneVerifiedAt) throw new UnauthorizedException("Verify phone first");
    return this.prisma.userProfile.findUnique({ where: { userId } });
  }

  async save(userId: string, value: unknown) {
    const data = parseProfile(value);
    const user = await this.users.findById(userId);
    if (!user || !user.phoneVerifiedAt) throw new UnauthorizedException("Verify phone first");
    const options = { where: { userId }, create: { userId, ...data }, update: data };
    const { weightKg } = data;
    if (typeof weightKg !== "number") return this.prisma.userProfile.upsert(options);

    const day = weightEntryDay(new Date());
    return this.prisma.$transaction(async (tx) => {
      const saved = await tx.userProfile.upsert(options);
      await recordWeight(tx, userId, weightKg, day);
      return saved;
    });
  }

  async getWeightProgress(userId: string): Promise<WeightProgress> {
    const user = await this.users.findById(userId);
    if (!user?.phoneVerifiedAt) throw new UnauthorizedException("Verify phone first");
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
      select: { weightKg: true, weightEntries: { orderBy: { day: "desc" }, take: 30, select: { day: true, weightKg: true } } },
    });
    return {
      hasProfile: Boolean(profile),
      currentWeightKg: profile?.weightKg ?? null,
      entries: profile?.weightEntries.map(({ day, weightKg }) => ({ day: day.toISOString().slice(0, 10), weightKg })) ?? [],
    };
  }

  async saveWeight(userId: string, weightKg: number): Promise<void> {
    const user = await this.users.findById(userId);
    if (!user?.phoneVerifiedAt) throw new UnauthorizedException("Verify phone first");
    const day = weightEntryDay(new Date());
    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.userProfile.updateMany({ where: { userId }, data: { weightKg } });
      if (updated.count === 0) throw new ConflictException("Complete the fitness profile first");
      await recordWeight(tx, userId, weightKg, day);
    });
  }
}
