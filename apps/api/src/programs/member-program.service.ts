import { ConflictException, Injectable } from "@nestjs/common";
import type { MemberProgramInput } from "@gym-app/shared";
import { CatalogService } from "../catalog/catalog.service.js";
import { PrismaService } from "../lib/prisma.service.js";
import { resolveProgramExercises } from "./program-exercises.js";

const programFields = { title: true, exercises: true, updatedAt: true } as const;

@Injectable()
export class MemberProgramService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
  ) {}

  get(userId: string) {
    return this.prisma.memberProgram.findUnique({ where: { userId }, select: programFields });
  }

  async save(userId: string, input: MemberProgramInput) {
    const data = {
      title: input.title.trim(),
      exercises: resolveProgramExercises(this.catalog, input.exercises),
      catalogRelease: this.catalog.release().releaseId,
    };
    const profile = await this.prisma.userProfile.findUnique({ where: { userId }, select: { weightKg: true } });
    if (profile?.weightKg == null) throw new ConflictException("Record your weight in your fitness profile first");
    return this.prisma.memberProgram.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
      select: programFields,
    });
  }
}
