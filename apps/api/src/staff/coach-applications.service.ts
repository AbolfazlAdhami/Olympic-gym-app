import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, type StaffRole } from "../generated/prisma/client.js";
import { PrismaService } from "../lib/prisma.service.js";
import { prepareAccountCredentials } from "../utils/credentials.js";
import type { CoachApplicationDetailsDto, CoachSignupDto } from "./dto/coach-application.dto.js";
import type { StaffPaginationDto } from "./staff.dto.js";

function applicationData(details: CoachApplicationDetailsDto) {
  const { fullName, city, coachingMode, specialty, experienceYears, bio, certificate } = details;
  return { fullName, city, coachingMode, specialty, experienceYears, bio, certificate: certificate ?? null };
}

function requireAdmin(role: StaffRole) {
  if (role !== "admin") throw new ForbiddenException("Admin access required");
}

@Injectable()
export class CoachApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async register({ phone, password, details }: CoachSignupDto): Promise<void> {
    const credentials = await prepareAccountCredentials(phone, password);
    try {
      await this.prisma.user.create({ data: {
        ...credentials,
        staff: { create: {
          role: "coach",
          approved: false,
          ...(details && { application: { create: applicationData(details) } }),
        } },
      } });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("Account already exists");
      }
      throw error;
    }
  }

  async readOwn(userId: string) {
    const coach = await this.prisma.staffMembership.findUnique({
      where: { userId, role: "coach" }, select: { approved: true, application: true },
    });
    if (!coach) throw new ForbiddenException("Coach access required");
    return { approved: coach.approved, details: coach.application };
  }

  async saveOwn(userId: string, input: CoachApplicationDetailsDto): Promise<void> {
    const data = applicationData(input);
    await this.prisma.$transaction(async tx => {
      // Take the membership row lock so approval and application edits serialize.
      const pending = await tx.staffMembership.updateMany({
        where: { userId, role: "coach", approved: false }, data: { approved: false },
      });
      if (pending.count === 0) throw new ForbiddenException("Pending coach application required");
      await tx.coachApplication.upsert({ where: { coachId: userId }, create: { coachId: userId, ...data }, update: data });
    });
  }

  async list(role: StaffRole, { offset = 0, limit = 50 }: StaffPaginationDto) {
    requireAdmin(role);
    const accounts = await this.prisma.user.findMany({
      where: { staff: { is: { role: "coach", approved: false } } }, skip: offset, take: limit,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { id: true, phoneE164: true, staff: { select: { application: true } } },
    });
    return accounts.map(({ id, phoneE164, staff }) => ({
      id, phone: phoneE164, name: staff?.application?.fullName ?? null, role: "coach" as const, details: staff?.application ?? null,
    }));
  }

  async approve(role: StaffRole, userId: string): Promise<void> {
    requireAdmin(role);
    const result = await this.prisma.staffMembership.updateMany({
      where: { userId, role: "coach", approved: false, application: { isNot: null } }, data: { approved: true },
    });
    if (result.count > 0) return;
    const membership = await this.prisma.staffMembership.findUnique({ where: { userId, role: "coach" }, select: { approved: true } });
    if (!membership) throw new NotFoundException("Coach application not found");
    if (!membership.approved) throw new ConflictException("Coach application details are required before approval");
  }
}
