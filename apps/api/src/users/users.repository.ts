import { Injectable } from "@nestjs/common";
import { PrismaService } from "../lib/prisma.service.js";

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByPhone(phoneE164: string) {
    return this.prisma.user.findUnique({ where: { phoneE164 } });
  }

  create(
    phoneE164: string,
    passwordHash: string,
    session: {
      accessHash: string;
      refreshHash: string;
      accessExpiresAt: Date;
      refreshExpiresAt: Date;
    },
  ) {
    return this.prisma.user.create({ data: { phoneE164, passwordHash, sessions: { create: session } } });
  }

  async markPhoneVerified(id: string) {
    await this.prisma.user.updateMany({ where: { id, phoneVerifiedAt: null }, data: { phoneVerifiedAt: new Date() } });
    return this.findById(id);
  }
}
