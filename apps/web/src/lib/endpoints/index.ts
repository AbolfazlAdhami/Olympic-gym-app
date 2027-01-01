export const catalogEndpoints = {
  release: "catalog/release",
  exercises: "catalog/exercises",
} as const;

export const staffEndpoints = {
  signup: "staff/signup",
  login: "staff/login",
  accountLogin: "auth/login",
  me: "staff/me",
  logout: "auth/logout",
  coachStudents: "staff/coach-students",
  directory: {
    users: "staff/users",
    coaches: "staff/coaches",
    students: "staff/students",
    "coach-applications": "staff/coach-applications",
  },
  programs: "staff/programs",
  program: (id: string) => `staff/programs/${encodeURIComponent(id)}`,
  approveCoach: (id: string) => `staff/coach-applications/${encodeURIComponent(id)}/approve`,
  ownCoachApplication: "staff/coach-applications/me",
} as const;
