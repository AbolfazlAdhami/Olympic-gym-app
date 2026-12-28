import type { MemberProgramInput, SavedMemberProgram } from "@gym-app/shared";
import { authenticatedRequest } from "../account/account.api";

const programPath = "/users/me/program";

export function loadMemberProgram(): Promise<SavedMemberProgram | null> {
  return authenticatedRequest(programPath, "GET");
}

export function saveMemberProgram(program: MemberProgramInput): Promise<SavedMemberProgram> {
  return authenticatedRequest(programPath, "PUT", program);
}
