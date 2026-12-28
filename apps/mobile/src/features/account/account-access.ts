import type { AccountState } from "./account.slice";

export function canEnterApp({ status, user }: AccountState): boolean {
  return status === "ready" && user !== null;
}
