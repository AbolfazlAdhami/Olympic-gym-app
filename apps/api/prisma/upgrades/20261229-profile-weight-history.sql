BEGIN;

CREATE TABLE IF NOT EXISTS "profile_weight_entries" (
    "user_id" UUID NOT NULL,
    "day" DATE NOT NULL,
    "weight_kg" SMALLINT NOT NULL,
    CONSTRAINT "profile_weight_entries_pkey" PRIMARY KEY ("user_id", "day"),
    CONSTRAINT "profile_weight_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("user_id") ON DELETE CASCADE ON UPDATE CASCADE
);

COMMIT;
