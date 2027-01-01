#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

case "${1:-dashboards}" in
  dashboards) test_name='staff dashboards' ;;
  approval) test_name='coach signup and approval' ;;
  *) echo 'Usage: test-staff-pagination.sh [dashboards|approval]' >&2; exit 2 ;;
esac

if [[ -z "${OLYMPIC_TEST_POSTGRES_URL:-}" ]] && ! docker info --format '{{.ServerVersion}}' >/dev/null; then
  echo 'The staff pagination test requires access to a local Docker daemon.' >&2
  exit 1
fi

work_dir=$(mktemp -d "${TMPDIR:-/tmp}/olympic-staff-pagination.XXXXXX")
container_id=
local_database=
api_pid=
web_pid=
cleanup() {
  local result=$?
  for pid in "$web_pid" "$api_pid"; do
    if [[ -n "$pid" ]]; then
      kill "$pid" 2>/dev/null || true
      wait "$pid" 2>/dev/null || true
    fi
  done
  if ((result != 0)); then
    for log in "$work_dir/api.log" "$work_dir/web.log"; do
      if [[ -f "$log" ]]; then tail -n 25 "$log"; fi
    done
  fi
  if [[ -n "$container_id" ]]; then docker stop "$container_id" >/dev/null || true; fi
  if [[ -n "$local_database" ]]; then
    dropdb --maintenance-db="$OLYMPIC_TEST_POSTGRES_URL" "$local_database" || result=1
  fi
  rm -rf -- "$work_dir"
  exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if [[ -n "${OLYMPIC_TEST_POSTGRES_URL:-}" ]]; then
  version=$(psql -XAt --dbname="$OLYMPIC_TEST_POSTGRES_URL" --command='SHOW server_version_num')
  if [[ ! "$version" =~ ^17[0-9]{4}$ ]]; then
    echo 'OLYMPIC_TEST_POSTGRES_URL must point to PostgreSQL 17.' >&2
    exit 1
  fi
  test_database="olympic_staff_test_$(openssl rand -hex 8)"
  createdb --maintenance-db="$OLYMPIC_TEST_POSTGRES_URL" "$test_database"
  local_database=$test_database
  DATABASE_URL=$(node --input-type=module - "$local_database" <<'JS'
const url = new URL(process.env.OLYMPIC_TEST_POSTGRES_URL);
url.pathname = `/${process.argv[2]}`;
console.log(url.href);
JS
)
else
  password=$(openssl rand -hex 24)
  container_id=$(POSTGRES_PASSWORD="$password" docker run --rm --detach \
    --publish 127.0.0.1::5432 \
    --env POSTGRES_DB=olympic_staff_test --env POSTGRES_PASSWORD postgres:17-alpine)

  for ((attempt = 0; attempt < 30; attempt++)); do
    if docker exec "$container_id" pg_isready -q -h 127.0.0.1 -U postgres -d olympic_staff_test; then
      break
    fi
    sleep 1
  done
  docker exec "$container_id" pg_isready -h 127.0.0.1 -U postgres -d olympic_staff_test

  database_address=$(docker port "$container_id" 5432/tcp)
  DATABASE_URL="postgresql://postgres:$password@$database_address/olympic_staff_test"
fi
export DATABASE_URL
export CATALOG_FILE="$PWD/data/exercises.fa.json"
npm run generate -w @gym-app/api
npm run db:migrate:deploy -w @gym-app/api
npm run build -w @gym-app/api

ports=$(node --input-type=module <<'JS'
import { once } from 'node:events';
import { createServer } from 'node:net';

const servers = [createServer(), createServer()];
await Promise.all(servers.map(server => once(server.listen(0, '127.0.0.1'), 'listening')));
console.log(servers.map(server => server.address().port).join(' '));
for (const server of servers) server.close();
JS
)
read -r api_port web_port <<< "$ports"
export OLYMPIC_TEST_API_URL="http://127.0.0.1:$api_port/api/v1"
export OLYMPIC_TEST_WEB_URL="http://127.0.0.1:$web_port"

# Build the web workspace separately from any running app.
web_dir="$work_dir/apps/web"
palette_dir="$work_dir/apps/mobile/src/styles"
mkdir -p "$web_dir" "$palette_dir"
cp -R apps/web/src apps/web/public apps/web/package.json apps/web/postcss.config.mjs apps/web/tsconfig.json "$web_dir/"
# The web theme test imports the shared colors through this sibling path.
cp apps/mobile/src/styles/palettes.ts "$palette_dir/"
ln -s "$PWD/node_modules" "$web_dir/node_modules"
export NEXT_TELEMETRY_DISABLED=1
NODE_ENV=production node node_modules/next/dist/bin/next build "$web_dir" --webpack

NODE_ENV=development PORT="$api_port" API_HOST=127.0.0.1 \
  node apps/api/dist/main.js > "$work_dir/api.log" 2>&1 &
api_pid=$!
NODE_ENV=production OLYMPIC_API_BASE_URL="$OLYMPIC_TEST_API_URL" \
  node node_modules/next/dist/bin/next start "$web_dir" --hostname 127.0.0.1 --port "$web_port" > "$work_dir/web.log" 2>&1 &
web_pid=$!

node --test --test-name-pattern="$test_name" scripts/staff-pagination.test.mjs
