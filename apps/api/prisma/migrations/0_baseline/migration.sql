-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('admin', 'coach');

-- CreateEnum
CREATE TYPE "TrainingExperience" AS ENUM ('beginner', 'intermediate', 'advanced');

-- CreateEnum
CREATE TYPE "TrainingGoal" AS ENUM ('muscle_gain', 'fat_loss', 'strength', 'general_fitness');

-- CreateTable
CREATE TABLE "auth_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "access_hash" CHAR(64) NOT NULL,
    "refresh_hash" CHAR(64) NOT NULL,
    "access_expires_at" TIMESTAMPTZ(6) NOT NULL,
    "refresh_expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercises" (
    "id" VARCHAR(4) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "category" VARCHAR(32) NOT NULL,
    "body_part" VARCHAR(32) NOT NULL,
    "equipment" VARCHAR(48) NOT NULL,
    "instructions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "muscle_group" VARCHAR(48) NOT NULL,
    "secondary_muscles" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "target" VARCHAR(48) NOT NULL,
    "media_id" VARCHAR(32) NOT NULL,
    "image" VARCHAR(255) NOT NULL,
    "gif_url" VARCHAR(255) NOT NULL,
    "source_created_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "member_programs" (
    "user_id" UUID NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "catalog_release" CHAR(40) NOT NULL,
    "exercises" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "member_programs_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "profile_weight_entries" (
    "user_id" UUID NOT NULL,
    "day" DATE NOT NULL,
    "weight_kg" SMALLINT NOT NULL,

    CONSTRAINT "profile_weight_entries_pkey" PRIMARY KEY ("user_id","day")
);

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

-- CreateTable
CREATE TABLE "user_profiles" (
    "user_id" UUID NOT NULL,
    "name" VARCHAR(60) NOT NULL,
    "age" SMALLINT NOT NULL,
    "height_cm" SMALLINT NOT NULL,
    "weight_kg" SMALLINT,
    "experience" "TrainingExperience" NOT NULL,
    "goal" "TrainingGoal" NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "phone_e164" VARCHAR(16) NOT NULL,
    "phone_verified_at" TIMESTAMPTZ(6),
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "auth_sessions_access_hash_key" ON "auth_sessions"("access_hash");

-- CreateIndex
CREATE UNIQUE INDEX "auth_sessions_refresh_hash_key" ON "auth_sessions"("refresh_hash");

-- CreateIndex
CREATE INDEX "auth_sessions_user_id_idx" ON "auth_sessions"("user_id");

-- CreateIndex
CREATE INDEX "auth_sessions_refresh_expires_at_idx" ON "auth_sessions"("refresh_expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "exercises_media_id_key" ON "exercises"("media_id");

-- CreateIndex
CREATE INDEX "exercises_category_idx" ON "exercises"("category");

-- CreateIndex
CREATE INDEX "exercises_equipment_idx" ON "exercises"("equipment");

-- CreateIndex
CREATE INDEX "exercises_name_idx" ON "exercises"("name");

-- CreateIndex
CREATE INDEX "staff_programs_coach_id_created_at_idx" ON "staff_programs"("coach_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_e164_key" ON "users"("phone_e164");

-- AddForeignKey
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "member_programs" ADD CONSTRAINT "member_programs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profile_weight_entries" ADD CONSTRAINT "profile_weight_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staff_memberships" ADD CONSTRAINT "staff_memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staff_programs" ADD CONSTRAINT "staff_programs_coach_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
