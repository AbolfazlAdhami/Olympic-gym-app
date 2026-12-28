import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../lib/prisma.service.js";
import { UsersRepository } from "./users.repository.js";

const experiences = ["beginner", "intermediate", "advanced"] as const;
const goals = ["muscle_gain", "fat_loss", "strength", "general_fitness"] as const;

interface ProfileInput {
  name: string;
  age: number;
  heightCm: number;
  experience: (typeof experiences)[number];
  goal: (typeof goals)[number];
}

export function parseProfile(value: unknown): ProfileInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new BadRequestException("Invalid profile");
  const record = value as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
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
    return this.prisma.userProfile.upsert({ where: { userId }, create: { userId, ...data }, update: data });
  }
}
