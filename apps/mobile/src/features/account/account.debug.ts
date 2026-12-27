type DebugValue = string | number | boolean | readonly string[] | undefined;

export function accountDebug(event: string, context: Readonly<Record<string, DebugValue>> = {}): void {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.log(`[Olympic auth] ${event}`, context);
  }
}

export function accountResponseDiagnostics(envelope: unknown) {
  if (typeof envelope !== "object" || envelope === null) return {};

  const metadata = "metadata" in envelope ? envelope.metadata : null;
  const id = typeof metadata === "object" && metadata !== null && "requestId" in metadata
    ? metadata.requestId : undefined;
  const requestId = typeof id === "string" && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ? id : undefined;

  const error = "error" in envelope ? envelope.error : null;
  const validationFields = typeof error === "object" && error !== null && "details" in error && Array.isArray(error.details)
    ? error.details.filter((field: unknown) => field === "phone" || field === "password" || field === "code")
    : undefined;

  return { requestId, validationFields };
}
