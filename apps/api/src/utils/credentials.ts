import { BadRequestException } from "@nestjs/common";
import { randomBytes, scrypt as callbackScrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(callbackScrypt);

export function normalizePhone(value: unknown): string {
  if (typeof value !== "string") throw new BadRequestException("Invalid phone number");
  const digits = value
    .trim()
    .replace(/[۰-۹]/g, (character) => String(character.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (character) => String(character.charCodeAt(0) - 0x0660))
    .replace(/[\s()-]/g, "");
  const international = digits.startsWith("00") ? `+${digits.slice(2)}` : digits;
  const phone = /^09\d{9}$/.test(international) ? `+98${international.slice(1)}` : international;
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new BadRequestException("Invalid phone number");
  return phone;
}

export function validatePassword(value: unknown): string {
  if (typeof value !== "string" || value.length < 12 || value.length > 128) {
    throw new BadRequestException("Password must contain 12 to 128 characters");
  }
  return value;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function prepareAccountCredentials(phone: unknown, password: unknown) {
  const phoneE164 = normalizePhone(phone);
  const passwordHash = await hashPassword(validatePassword(password));
  return { phoneE164, passwordHash };
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt" || !/^[a-f0-9]{32}$/.test(parts[1]) || !/^[a-f0-9]{128}$/.test(parts[2])) return false;
  const hash = (await scrypt(password, Buffer.from(parts[1], "hex"), 64)) as Buffer;
  return timingSafeEqual(hash, Buffer.from(parts[2], "hex"));
}
