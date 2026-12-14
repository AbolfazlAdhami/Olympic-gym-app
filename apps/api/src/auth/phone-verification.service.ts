import { BadRequestException, ConflictException, HttpException, HttpStatus, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { UsersRepository } from "../users/users.repository.js";

const CODE_TTL_MS = 10 * 60 * 1000;
const REQUEST_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

interface Challenge {
  digest: Buffer;
  salt: Buffer;
  expiresAt: number;
  issuedAt: number;
  attempts: number;
}

function normalizedCode(value: unknown): string {
  if (typeof value !== "string") throw new BadRequestException("Invalid verification code");
  const code = value.trim().replace(/[۰-۹]/g, character => String(character.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, character => String(character.charCodeAt(0) - 0x0660));
  if (!/^\d{6}$/.test(code)) throw new BadRequestException("Invalid verification code");
  return code;
}

@Injectable()
export class PhoneVerificationService {
  private readonly pending = new Map<string, Challenge>();

  constructor(private readonly users: UsersRepository) {}

  private assertTerminalDriver(): void {
    // Terminal delivery has no proof of phone possession; never enable it in production.
    if (process.env.NODE_ENV !== "development" || process.env.PHONE_VERIFICATION_DRIVER !== "terminal") {
      throw new ServiceUnavailableException("Phone verification provider is not configured");
    }
  }

  async request(userId: string): Promise<{ expiresIn: number }> {
    this.assertTerminalDriver();
    const user = await this.users.findById(userId);
    if (!user) throw new BadRequestException("Account not found");
    if (user.phoneVerifiedAt) throw new ConflictException("Phone already verified");
    const now = Date.now();
    const previous = this.pending.get(userId);
    if (previous && now - previous.issuedAt < REQUEST_COOLDOWN_MS) throw new HttpException("Try again later", HttpStatus.TOO_MANY_REQUESTS);
    const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
    const salt = randomBytes(16);
    this.pending.set(userId, {
      digest: createHash("sha256").update(salt).update(code).digest(), salt,
      expiresAt: now + CODE_TTL_MS, issuedAt: now, attempts: 0,
    });
    console.info(`[DEV verification] userId=${userId} code=${code}`);
    return { expiresIn: CODE_TTL_MS / 1000 };
  }

  async verify(userId: string, value: unknown) {
    this.assertTerminalDriver();
    const code = normalizedCode(value);
    const challenge = this.pending.get(userId);
    if (!challenge || challenge.expiresAt <= Date.now()) {
      this.pending.delete(userId);
      throw new BadRequestException("Code expired or invalid");
    }
    challenge.attempts += 1;
    const actual = createHash("sha256").update(challenge.salt).update(code).digest();
    if (!timingSafeEqual(challenge.digest, actual)) {
      if (challenge.attempts >= MAX_ATTEMPTS) this.pending.delete(userId);
      throw new BadRequestException("Code expired or invalid");
    }
    this.pending.delete(userId);
    const user = await this.users.markPhoneVerified(userId);
    if (!user) throw new BadRequestException("Account not found");
    return { id: user.id, phoneE164: user.phoneE164, phoneVerifiedAt: user.phoneVerifiedAt,
      createdAt: user.createdAt, updatedAt: user.updatedAt };
  }
}
