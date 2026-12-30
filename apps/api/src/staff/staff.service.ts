import { resolveProgramExercises } from "../programs/program-exercises.js";
import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { createHash } from "node:crypto";
import { Prisma, type StaffRole } from "../generated/prisma/client.js";
import { AuthService } from "../auth/auth.service.js";
import { CatalogService } from "../catalog/catalog.service.js";
import { PrismaService } from "../lib/prisma.service.js";
import { hashPassword, normalizePhone, validatePassword } from "../utils/credentials.js";
import type { CoachStudentDto, CreateStaffProgramDto, StaffPaginationDto, StaffProgramSearchDto, StaffSignupDto } from "./staff.dto.js";

const summary = { id: true, title: true, createdAt: true } as const;
const directoryFields = {
  id: true, phoneE164: true, profile: { select: { name: true } }, staff: { select: { role: true } },
} as const;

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
          phoneE164, passwordHash, staff: { create: { role: invite.role, approved: invite.role === "admin" } },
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
    const member = await this.getMembership(user.id);
    if (!member.approved) throw new ConflictException("Coach approval pending");
    return { role: member.role, ...(await this.auth.issue(user.id)) };
  }

  private async getMembership(userId: string) {
    const member = await this.prisma.staffMembership.findUnique({
      where: { userId }, select: { userId: true, role: true, approved: true },
    });
    if (!member) throw new ForbiddenException("Staff access required");
    return member;
  }

  async member(userId: string) {
    const member = await this.getMembership(userId);
    if (!member.approved) throw new ForbiddenException("Staff approval required");
    return member;
  }

  async registerCoach(phone: string, password: string) {
    const phoneE164 = normalizePhone(phone);
    const passwordHash = await hashPassword(validatePassword(password));
    try {
      await this.prisma.user.create({ data: {
        phoneE164, passwordHash, staff: { create: { role: "coach", approved: false } },
      } });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("Account already exists");
      }
      throw error;
    }
  }

  listCoachApplications(member: { role: StaffRole }, pagination: StaffPaginationDto) {
    if (member.role !== "admin") throw new ForbiddenException("Admin access required");
    return this.readDirectory({ staff: { is: { role: "coach", approved: false } } }, pagination);
  }

  async approveCoach(member: { role: StaffRole }, userId: string) {
    if (member.role !== "admin") throw new ForbiddenException("Admin access required");
    const result = await this.prisma.staffMembership.updateMany({
      where: { userId, role: "coach" }, data: { approved: true },
    });
    if (result.count === 0) throw new NotFoundException("Coach application not found");
  }

  listAccounts(member: { role: StaffRole }, pagination: StaffPaginationDto, coachesOnly = false) {
    if (member.role !== "admin") throw new ForbiddenException("Admin access required");
    return this.readDirectory(coachesOnly ? { staff: { is: { role: "coach", approved: true } } } : {}, pagination);
  }

  listStudents(member: { userId: string; role: StaffRole }, pagination: StaffPaginationDto) {
    if (member.role !== "coach") throw new ForbiddenException("Coach access required");
    return this.readDirectory({ staff: { is: null }, coachAssignments: { some: { coachId: member.userId } } }, pagination);
  }

  private async readDirectory(where: Prisma.UserWhereInput, { offset = 0, limit = 50 }: StaffPaginationDto) {
    const accounts = await this.prisma.user.findMany({
      where, skip: offset, take: limit, orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: directoryFields,
    });
    return accounts.map(account => ({
      id: account.id, phone: account.phoneE164, name: account.profile?.name ?? null, role: account.staff?.role ?? "member",
    }));
  }

  async setCoachStudent(member: { role: StaffRole }, input: CoachStudentDto) {
    if (member.role !== "admin") throw new ForbiddenException("Admin access required");
    const coachPhone = normalizePhone(input.coachPhone);
    const studentPhone = normalizePhone(input.studentPhone);
    await this.prisma.$transaction(async tx => {
      const [coach, student] = await Promise.all([
        tx.staffMembership.findFirst({ where: { role: "coach", approved: true, user: { phoneE164: coachPhone } }, select: { userId: true } }),
        tx.user.findFirst({ where: { phoneE164: studentPhone, staff: { is: null } }, select: { id: true } }),
      ]);
      if (!coach || !student) throw new NotFoundException("Coach or student not found");
      const assignment = { coachId: coach.userId, studentId: student.id };
      if (input.assigned) {
        await tx.coachStudent.createMany({ data: [assignment], skipDuplicates: true });
      } else {
        await tx.coachStudent.deleteMany({ where: assignment });
      }
    });
  }

  listPrograms(member: { userId: string; role: StaffRole }, { q = "", offset = 0, limit = 50 }: StaffProgramSearchDto = {}) {
    return this.prisma.staffProgram.findMany({
      where: {
        coachId: member.role === "coach" ? member.userId : undefined,
        title: { contains: q.trim(), mode: "insensitive" },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: offset, take: limit, select: summary,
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
    const exercises = resolveProgramExercises(this.catalog, input.exercises);
    return this.prisma.staffProgram.create({
      data: { coachId: userId, title: input.title.trim(), exercises, catalogRelease: this.catalog.release().releaseId },
      select: summary,
    });
  }
}
