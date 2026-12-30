import type { AccountState } from "./account.slice";

export function canEnterApp({ status, user }: AccountState): boolean {
  return status === "ready" && user !== null;
}

export function catalogRouteAccess(account: AccountState): "allow" | "pending" | "/" | "/login" {
  if (canEnterApp(account)) return "allow";
  if (account.status === "ready") return "/login";
  if (account.status === "error") return "/";
  return "pending";
}
