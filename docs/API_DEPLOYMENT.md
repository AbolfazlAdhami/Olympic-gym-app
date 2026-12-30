# M1 API deployment on a VPS

The examples use a single Linux VPS with systemd, Caddy as the public HTTPS entry point, and PostgreSQL 17 on a private connection. Rehearse on staging before switching the mobile app's API URL.

## Prepare a release

Check out the chosen Git commit at `/opt/olympic/current` (or point that symlink at the checked-out release). Install the Node version from `.nvmrc` and keep the catalog JSON and workspaces together.

```sh
npm ci --include=dev
npm run generate -w @gym-app/api
npm run db:seed:check
npm run build -w @gym-app/api
```

Give the API a dedicated system user and a database login with read/write privileges on application tables. Use a separate database owner login for migrations. Grant the runtime login access to newly migrated application tables before restarting the API. Store the service environment in `/etc/olympic/api.env` with root ownership and mode `0600`. Keep the migration login in the operator's secret store. Use a private database endpoint and require verified TLS if PostgreSQL runs on a separate host.

```dotenv
NODE_ENV=production
API_HOST=127.0.0.1
PORT=3001
DATABASE_URL=<runtime PostgreSQL connection URL>
```

The checked-in catalog and its commit-pinned media URL are the defaults. If overriding the catalog, set `CATALOG_FILE` to an absolute path and keep `CATALOG_RELEASE` and `EXERCISE_MEDIA_BASE_URL` tied to the same release. Leave development phone verification disabled.

## Deploy migrations

Take a backup before applying schema changes. Run the commands from the release directory with the migration owner's `DATABASE_URL` supplied to the shell by the secret store.

For an empty database, go directly to the deploy command below. For a database initialized with `db push` or the legacy SQL upgrades, restore a copy first. Bring the copy up to the baseline using only the reviewed missing upgrades. Compare against the Prisma models from the commit that introduced `0_baseline`, so newer migrations do not enter the comparison:

```sh
baseline_dir=$(mktemp -d)
git archive 11c634f apps/api/prisma/schema.prisma apps/api/prisma/models | tar -xf - -C "$baseline_dir"
npm exec -w @gym-app/api -- prisma migrate diff --from-config-datasource \
  --to-schema "$baseline_dir/apps/api/prisma" --exit-code
```

Exit code 2 means the schemas differ. Review the differences before baselining. After rehearsing on the copy, repeat the comparison against the deployment target. Confirm that the target returns exit code 0 and has no Prisma migration history, then record `0_baseline` on it with `npm exec -w @gym-app/api -- prisma migrate resolve --applied 0_baseline`. The legacy SQL files are outside Prisma's migration path.

Apply pending migrations and check their status:

```sh
npm run db:migrate:deploy -w @gym-app/api
npm exec -w @gym-app/api -- prisma migrate status
```

## Serve the API over HTTPS

Example systemd unit for the dedicated `olympic` user. Replace the Node path with the installed binary path.

```ini
[Unit]
Description=Olympic API
After=network-online.target
Wants=network-online.target

[Service]
User=olympic
WorkingDirectory=/opt/olympic/current
EnvironmentFile=/etc/olympic/api.env
ExecStart=/usr/local/bin/node apps/api/dist/main.js
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=multi-user.target
```

Point the API domain at the VPS. Restrict PostgreSQL and port 3001 to private access. Configure Caddy on the same host as the sole public proxy, using the real API domain in place of `api.example.com`:

```caddyfile
api.example.com {
    reverse_proxy 127.0.0.1:3001
}
```

Validate the Caddy configuration before reloading. The API trusts loopback proxy addresses in this production setup, so keep Caddy at the public edge and retain its default handling of forwarded client-IP headers. If adding another proxy in front, review that trust configuration before opening traffic. Run one API process while auth rate limits are process-local.

## Verify and monitor

```sh
curl -fsS --max-time 5 https://api.example.com/api/v1/health
curl -fsS --max-time 5 https://api.example.com/api/v1/health/ready
curl -fsS --max-time 5 https://api.example.com/api/v1/catalog/release
```

Monitor process liveness, readiness, and API error rates. Readiness returns 503 when the database connectivity check fails. Verify public HTTPS, the published catalog release and media URLs, and phone/password signup and returning-user sign-in with a staging test account. Verify that API docs are disabled and test readiness during a database outage on staging. Keep status and timing metrics. Exclude credentials, auth headers, verification codes, request bodies and fitness records from logs.

## Back up and recover

Run `npm run db:rehearse` from the repository root with the project's Node version, installed npm dependencies, OpenSSL, and a local Docker daemon. The command applies migrations in a temporary PostgreSQL 17 container, seeds the published catalog, and times a backup restore into a fresh database. It checks migration status, the restored schema, and every seeded exercise row before cleaning up the container and dump.

Schedule recurring PostgreSQL backups and also take one immediately before each migration. Use the PostgreSQL 17 client tools and a configured libpq connection service with a protected password file. Set `OLYMPIC_BACKUP_DIR` to a private backup directory.

```sh
umask 077
pg_dump --dbname=service=olympic_backup --format=custom \
  --file="$OLYMPIC_BACKUP_DIR/olympic-$(date -u +%Y%m%dT%H%M%SZ).dump"
```

Keep an encrypted copy off the VPS and monitor backup age. Test recovery into a **fresh, isolated database** using `pg_restore --exit-on-error --no-owner --no-acl --dbname=service=olympic_restore <archive-path>`. Reapply the runtime grants to the restored database. Verify migration status, account and catalog access, and record the time to restore before relying on the backup.

Keep the previous app release. If a release fails, switch the service back to the previous checkout only after verifying it works with the migrated schema. If a database restore is necessary, stop writes and restore into a separate database before switching. Record any data written after the restore point and how it will be reconciled.
