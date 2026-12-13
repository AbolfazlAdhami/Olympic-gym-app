import { randomUUID } from "node:crypto";

export function responseMetadata() {
  return { requestId: randomUUID(), timestamp: new Date().toISOString() };
}
