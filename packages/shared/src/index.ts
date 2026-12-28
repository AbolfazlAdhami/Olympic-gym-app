export const EXERCISE_CATEGORIES = ["back", "cardio", "chest", "lower arms", "lower legs", "neck", "shoulders", "upper arms", "upper legs", "waist"] as const;

function normalizeExerciseSearch(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u0640\u064b-\u065f\u0670]/g, "")
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/[\s\u200c\u200d-]+/g, " ")
    .trim();
}

export function exerciseSearchTerms(search: string): string[] {
  const normalized = normalizeExerciseSearch(search);
  return normalized ? normalized.split(" ") : [];
}

export function matchesExerciseSearch(exercise: { id: string; name: string }, terms: readonly string[]): boolean {
  if (terms.length === 0) return true;
  const name = normalizeExerciseSearch(exercise.name);
  return terms.every((term) => exercise.id === term || name.includes(term));
}

export const BODY_PARTS = EXERCISE_CATEGORIES;

export const EQUIPMENT_VALUES = [
  "assisted",
  "band",
  "barbell",
  "body weight",
  "bosu ball",
  "cable",
  "dumbbell",
  "elliptical machine",
  "ez barbell",
  "hammer",
  "kettlebell",
  "leverage machine",
  "medicine ball",
  "olympic barbell",
  "resistance band",
  "roller",
  "rope",
  "skierg machine",
  "sled machine",
  "smith machine",
  "stability ball",
  "stationary bike",
  "stepmill machine",
  "tire",
  "trap bar",
  "upper body ergometer",
  "weighted",
  "wheel roller",
] as const;

export const MUSCLE_GROUPS = [
  "abdominals",
  "ankle stabilizers",
  "ankles",
  "biceps",
  "calves",
  "chest",
  "core",
  "deltoids",
  "forearms",
  "glutes",
  "hamstrings",
  "hands",
  "hip flexors",
  "latissimus dorsi",
  "lats",
  "lower back",
  "obliques",
  "quadriceps",
  "rhomboids",
  "rotator cuff",
  "shoulders",
  "soleus",
  "trapezius",
  "traps",
  "triceps",
  "upper back",
  "wrist extensors",
  "wrist flexors",
  "wrists",
] as const;

export const TARGETS = [
  "abductors",
  "abs",
  "adductors",
  "biceps",
  "calves",
  "cardiovascular system",
  "delts",
  "forearms",
  "glutes",
  "hamstrings",
  "lats",
  "levator scapulae",
  "pectorals",
  "quads",
  "serratus anterior",
  "spine",
  "traps",
  "triceps",
  "upper back",
] as const;

export const SECONDARY_MUSCLES = [
  "abdominals",
  "ankle stabilizers",
  "ankles",
  "back",
  "biceps",
  "brachialis",
  "calves",
  "chest",
  "core",
  "deltoids",
  "feet",
  "forearms",
  "glutes",
  "grip muscles",
  "groin",
  "hamstrings",
  "hands",
  "hip flexors",
  "inner thighs",
  "latissimus dorsi",
  "lats",
  "lower abs",
  "lower back",
  "obliques",
  "quadriceps",
  "rear deltoids",
  "rhomboids",
  "rotator cuff",
  "shins",
  "shoulders",
  "soleus",
  "sternocleidomastoid",
  "trapezius",
  "traps",
  "triceps",
  "upper back",
  "upper chest",
  "wrist extensors",
  "wrist flexors",
  "wrists",
] as const;

export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];
export type BodyPart = (typeof BODY_PARTS)[number];
export type Equipment = (typeof EQUIPMENT_VALUES)[number];
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];
export type Target = (typeof TARGETS)[number];
export type SecondaryMuscle = (typeof SECONDARY_MUSCLES)[number];

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  bodyPart: BodyPart;
  equipment: Equipment;
  instructions: string[];
  muscleGroup: MuscleGroup;
  secondaryMuscles: SecondaryMuscle[];
  target: Target;
  image: string;
  gifUrl: string;
  mediaId: string;
  createdAt: string;
}

export const PROGRAM_LIMITS = { title: 100, days: 7, sets: 20, reps: 100, exercises: 70 } as const;

export const PROFILE_WEIGHT_KG = { min: 20, max: 400 } as const;

export interface ProgramExerciseInput {
  exerciseId: string;
  day: number;
  sets: number;
  reps: number;
}

export interface MemberProgramInput {
  title: string;
  exercises: ProgramExerciseInput[];
}

export interface SavedMemberProgram {
  title: string;
  exercises: (ProgramExerciseInput & { name: string })[];
  updatedAt: string;
}

export interface WeightEntry {
  day: string;
  weightKg: number;
}

export interface WeightProgress {
  hasProfile: boolean;
  currentWeightKg: number | null;
  entries: WeightEntry[];
}
