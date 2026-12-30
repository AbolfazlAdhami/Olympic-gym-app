#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if ! docker info --format '{{.ServerVersion}}' >/dev/null; then
  echo 'The rehearsal requires access to a local Docker daemon.' >&2
  exit 1
fi

work_dir=$(mktemp -d "${TMPDIR:-/tmp}/olympic-postgres-rehearsal.XXXXXX")
container_id=
cleanup() {
  if [[ -n "$container_id" ]]; then
    docker stop "$container_id" >/dev/null || true
  fi
  rm -rf -- "$work_dir"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

password=$(openssl rand -hex 24)
container_id=$(POSTGRES_PASSWORD="$password" docker run --rm --detach \
  --publish 127.0.0.1::5432 \
  --env POSTGRES_DB=olympic_source \
  --env POSTGRES_PASSWORD \
  postgres:17-alpine)

for ((attempt = 0; attempt < 30; attempt++)); do
  if docker exec "$container_id" pg_isready -q -h 127.0.0.1 -U postgres -d olympic_source; then
    break
  fi
  sleep 1
done
docker exec "$container_id" pg_isready -h 127.0.0.1 -U postgres -d olympic_source
docker exec "$container_id" psql -X -At -U postgres -d olympic_source -c 'SHOW server_version'

host_port=$(docker port "$container_id" 5432/tcp)
db_url="postgresql://postgres:$password@$host_port"
export DATABASE_URL="$db_url/olympic_source"
export CATALOG_FILE="$PWD/data/exercises.fa.json"
expected_count=$(node -p 'require(process.env.CATALOG_FILE).length')

npm run generate -w @gym-app/api
npm run db:migrate:deploy -w @gym-app/api
npm run db:seed
npm exec -w @gym-app/api -- prisma migrate status

archive="$work_dir/olympic.dump"
docker exec "$container_id" pg_dump -U postgres --format=custom olympic_source > "$archive"
docker exec "$container_id" createdb -U postgres olympic_restore
time docker exec -i "$container_id" pg_restore -U postgres \
  --exit-on-error --no-owner --no-acl --dbname=olympic_restore < "$archive"

export DATABASE_URL="$db_url/olympic_restore"
npm exec -w @gym-app/api -- prisma migrate status
npm exec -w @gym-app/api -- prisma migrate diff --from-config-datasource --to-schema prisma --exit-code

for database in olympic_source olympic_restore; do
  docker exec "$container_id" psql -X -q -v ON_ERROR_STOP=1 -U postgres -d "$database" \
    -c 'COPY (SELECT * FROM exercises ORDER BY id) TO STDOUT' > "$work_dir/$database.tsv"
done

restored_count=$(wc -l < "$work_dir/olympic_restore.tsv")
if ((restored_count != expected_count)); then
  echo "Expected $expected_count exercise rows, found $((restored_count)) in the restored database." >&2
  exit 1
fi
cmp "$work_dir/olympic_source.tsv" "$work_dir/olympic_restore.tsv"
echo "PASS: PostgreSQL 17 migration and restore. All $expected_count exercise rows match."
