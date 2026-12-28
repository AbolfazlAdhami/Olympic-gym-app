BEGIN;

CREATE TABLE "member_programs" (
    "user_id" UUID NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "catalog_release" CHAR(40) NOT NULL,
    "exercises" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "member_programs_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "member_programs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

COMMIT;
