import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { createHash } from "node:crypto";
import { Prisma, type StaffRole } from "../generated/prisma/client.js";
import { AuthService } from "../auth/auth.service.js";
import { CatalogService } from "../catalog/catalog.service.js";
import { PrismaService } from "../lib/prisma.service.js";
import { hashPassword, normalizePhone, validatePassword } from "../utils/credentials.js";
import type { CreateStaffProgramDto, StaffSignupDto } from "./staff.dto.js";

const summary = { id: true, title: true, createdAt: true } as const;

@Injectable()
export class StaffService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthService,
    private readonly catalog: CatalogService,
  ) {}

  async signup(input: StaffSignupDto) {
    const phoneE164 = normalizePhone(input.phone);
    const codeHash = createHash("sha256").update(input.inviteCode).digest("hex");
    const passwordHash = await hashPassword(validatePassword(input.password));

    try {
      await this.prisma.$transaction(async tx => {
        const where = { codeHash, phoneE164, consumedAt: null, expiresAt: { gt: new Date() } };
        const invite = await tx.staffInvite.findFirst({ where, select: { role: true } });
        if (!invite) throw new ForbiddenException("Invalid or expired staff invitation");

        const claimed = await tx.staffInvite.updateMany({ where, data: { consumedAt: new Date() } });
        if (claimed.count !== 1) throw new ForbiddenException("Invalid or expired staff invitation");

        await tx.user.create({ data: {
          phoneE164, passwordHash, staff: { create: { role: invite.role } },
        } });
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("Account already exists");
      }
      throw error;
    }
  }

  async login(phone: string, password: string) {
    const user = await this.auth.authenticate(phone, password);
    const member = await this.member(user.id);
    return { role: member.role, ...(await this.auth.issue(user.id)) };
  }

  async member(userId: string) {
    const member = await this.prisma.staffMembership.findUnique({
      where: { userId }, select: { userId: true, role: true },
    });
    if (!member) throw new ForbiddenException("Staff access required");
    return member;
  }

  listPrograms(member: { userId: string; role: StaffRole }, search = "") {
    return this.prisma.staffProgram.findMany({
      where: {
        coachId: member.role === "coach" ? member.userId : undefined,
        title: { contains: search.trim(), mode: "insensitive" },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 50, select: summary,
    });
  }

  async readProgram(member: { userId: string; role: StaffRole }, id: string) {
    const program = await this.prisma.staffProgram.findFirst({
      where: { id, coachId: member.role === "coach" ? member.userId : undefined },
      select: { ...summary, exercises: true },
    });
    if (!program) throw new NotFoundException("Program not found");
    return program;
  }

  createProgram(userId: string, input: CreateStaffProgramDto) {
    const exerciseDays = new Set<string>();
    const exercises = input.exercises.map(({ exerciseId, day, sets, reps }) => {
      const exercise = this.catalog.get(exerciseId);
      const key = `${day}:${exerciseId}`;
      if (exerciseDays.has(key)) throw new BadRequestException("Exercise duplicated on a program day");
      exerciseDays.add(key);
      return { exerciseId, name: exercise.name, day, sets, reps };
    });
    return this.prisma.staffProgram.create({
      data: { coachId: userId, title: input.title.trim(), exercises, catalogRelease: this.catalog.release().releaseId },
      select: summary,
    });
  }
}
