CREATE TABLE "coach_students" (
    "coach_id" UUID NOT NULL,
    "student_id" UUID NOT NULL,
    CONSTRAINT "coach_students_pkey" PRIMARY KEY ("coach_id", "student_id")
);

CREATE INDEX "coach_students_student_id_idx" ON "coach_students"("student_id");

ALTER TABLE "coach_students" ADD CONSTRAINT "coach_students_coach_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "staff_memberships"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "coach_students" ADD CONSTRAINT "coach_students_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
