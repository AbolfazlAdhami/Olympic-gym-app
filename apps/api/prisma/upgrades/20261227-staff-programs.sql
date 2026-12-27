BEGIN;

-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('admin', 'coach');

-- CreateTable
CREATE TABLE "staff_memberships" (
    "user_id" UUID NOT NULL,
    "role" "StaffRole" NOT NULL,

    CONSTRAINT "staff_memberships_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "staff_invites" (
    "code_hash" CHAR(64) NOT NULL,
    "phone_e164" VARCHAR(16) NOT NULL,
    "role" "StaffRole" NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "consumed_at" TIMESTAMPTZ(6),

    CONSTRAINT "staff_invites_pkey" PRIMARY KEY ("code_hash")
);

-- CreateTable
CREATE TABLE "staff_programs" (
    "id" UUID NOT NULL,
    "coach_id" UUID NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "catalog_release" CHAR(40) NOT NULL,
    "exercises" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "staff_programs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "staff_programs_coach_id_created_at_idx" ON "staff_programs"("coach_id", "created_at");

-- AddForeignKey
ALTER TABLE "staff_memberships" ADD CONSTRAINT "staff_memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staff_programs" ADD CONSTRAINT "staff_programs_coach_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
