import type { User } from "../generated/prisma/client.js";

/** Safe account representation: credentials never leave the API. */
export type PublicUser = Omit<User, "passwordHash">;

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}
