-- CreateEnum
CREATE TYPE "CoachingMode" AS ENUM ('in_person', 'online', 'hybrid');

-- CreateTable
CREATE TABLE "coach_applications" (
    "coach_id" UUID NOT NULL,
    "full_name" VARCHAR(100) NOT NULL,
    "city" VARCHAR(80) NOT NULL,
    "coaching_mode" "CoachingMode" NOT NULL,
    "specialty" VARCHAR(120) NOT NULL,
    "experience_years" SMALLINT NOT NULL,
    "bio" VARCHAR(600) NOT NULL,
    "certificate" VARCHAR(200),
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "coach_applications_pkey" PRIMARY KEY ("coach_id")
);

-- AddForeignKey
ALTER TABLE "coach_applications" ADD CONSTRAINT "coach_applications_coach_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "staff_memberships"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

