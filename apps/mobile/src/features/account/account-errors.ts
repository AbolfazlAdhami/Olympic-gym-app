const NETWORK_ERROR = "ACCOUNT_NETWORK_UNREACHABLE";
const networkMessage = "اتصال به سرور برقرار نشد. اتصال اینترنت و در حال اجرا بودن API را بررسی کن.";

export class AccountNetworkError extends Error {
  readonly code = NETWORK_ERROR;

  constructor() {
    super(networkMessage);
  }
}

export function accountErrorMessage(error: unknown, fallback: string): string {
  // Redux Toolkit serializes rejected thunk errors, including their string code.
  if (typeof error === "object" && error !== null && "code" in error && error.code === NETWORK_ERROR) {
    return networkMessage;
  }
  return error instanceof Error ? error.message : fallback;
}
