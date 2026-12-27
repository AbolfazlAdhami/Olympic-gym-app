import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../lib/prisma.service.js";
import { UsersRepository } from "../users/users.repository.js";
import { toPublicUser } from "../users/user.model.js";
import { hashPassword, normalizePhone, validatePassword, verifyPassword } from "../utils/credentials.js";

const ACCESS_MS = 30 * 60 * 1000;
const REFRESH_MS = 30 * 24 * 60 * 60 * 1000;
const token = (): string => randomBytes(32).toString("base64url");
const digest = (value: string): string => createHash("sha256").update(value).digest("hex");
const tokenIsValid = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly prisma: PrismaService,
  ) {}

  async signup(phoneInput: unknown, passwordInput: unknown) {
    const phone = normalizePhone(phoneInput);
    const password = validatePassword(passwordInput);
    const passwordHash = await hashPassword(password);
    const accessToken = token();
    const refreshToken = token();
    try {
      const user = await this.users.create(phone, passwordHash, {
        accessHash: digest(accessToken),
        refreshHash: digest(refreshToken),
        accessExpiresAt: new Date(Date.now() + ACCESS_MS),
        refreshExpiresAt: new Date(Date.now() + REFRESH_MS),
      });
      return { user: toPublicUser(user), accessToken, refreshToken, expiresIn: ACCESS_MS / 1000 };
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("Account already exists");
      }
      throw error;
    }
  }

  async login(phoneInput: unknown, passwordInput: unknown) {
    const user = await this.authenticate(phoneInput, passwordInput);
    return { user, ...(await this.issue(user.id)) };
  }

  async authenticate(phoneInput: unknown, passwordInput: unknown) {
    const phone = normalizePhone(phoneInput);
    const password = validatePassword(passwordInput);
    const user = await this.users.findByPhone(phone);
    // Hash even for an unknown account to reduce account-existence timing differences.
    const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !valid) throw new UnauthorizedException("Invalid credentials");
    return toPublicUser(user);
  }

  async issue(userId: string) {
    const accessToken = token();
    const refreshToken = token();
    await this.prisma.authSession.create({
      data: {
        userId,
        accessHash: digest(accessToken),
        refreshHash: digest(refreshToken),
        accessExpiresAt: new Date(Date.now() + ACCESS_MS),
        refreshExpiresAt: new Date(Date.now() + REFRESH_MS),
      },
    });
    return { accessToken, refreshToken, expiresIn: ACCESS_MS / 1000 };
  }

  async refresh(value: unknown) {
    if (!tokenIsValid(value)) throw new UnauthorizedException();
    const accessToken = token();
    const refreshToken = token();
    const updated = await this.prisma.authSession.updateMany({
      where: { refreshHash: digest(value), revokedAt: null, refreshExpiresAt: { gt: new Date() } },
      data: { accessHash: digest(accessToken), refreshHash: digest(refreshToken), accessExpiresAt: new Date(Date.now() + ACCESS_MS), refreshExpiresAt: new Date(Date.now() + REFRESH_MS) },
    });
    if (updated.count !== 1) throw new UnauthorizedException();
    return { accessToken, refreshToken, expiresIn: ACCESS_MS / 1000 };
  }

  async userForAccess(value: unknown) {
    if (!tokenIsValid(value)) throw new UnauthorizedException();
    const session = await this.prisma.authSession.findFirst({
      where: {
        accessHash: digest(value),
        revokedAt: null,
        accessExpiresAt: { gt: new Date() },
        refreshExpiresAt: { gt: new Date() },
      },
    });
    if (!session) throw new UnauthorizedException();
    const user = await this.users.findById(session.userId);
    if (!user) throw new UnauthorizedException();
    return toPublicUser(user);
  }

  async logout(value: unknown): Promise<void> {
    if (!tokenIsValid(value)) throw new UnauthorizedException();
    await this.prisma.authSession.updateMany({ where: { refreshHash: digest(value) }, data: { revokedAt: new Date() } });
  }
}

// Well-formed scrypt value for equivalent verification work on unknown accounts.
const DUMMY_HASH = `scrypt:${"00".repeat(16)}:${"00".repeat(64)}`;
