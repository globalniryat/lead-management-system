#!/bin/sh
set -eu

MIGRATE_ATTEMPTS=10
MIGRATE_DELAY=3

if [ "${RUN_SEEDERS:-}" = "true" ] && [ "${CI_ENVIRONMENT:-}" = "production" ] && [ "${ALLOW_DEMO_SEED:-}" != "true" ]; then
    echo "Refusing to start: RUN_SEEDERS=true loads public demo accounts and is not allowed when CI_ENVIRONMENT=production." >&2
    echo "Remove RUN_SEEDERS, or set ALLOW_DEMO_SEED=true for a throwaway demo." >&2
    exit 1
fi

if [ -n "${ADMIN_EMAIL:-}" ] || [ -n "${ADMIN_PASSWORD:-}" ]; then
    if [ -z "${ADMIN_EMAIL:-}" ] || [ -z "${ADMIN_PASSWORD:-}" ]; then
        echo "Refusing to start: set both ADMIN_EMAIL and ADMIN_PASSWORD, or neither." >&2
        exit 1
    fi
fi

# The database can take a while to accept connections after a deploy. `spark migrate` prints errors but
# exits 0, so success is recognised by its closing message.
attempt=1
while :; do
    output=$(php spark migrate --no-header 2>&1) || true
    echo "$output"

    case "$output" in
        *"Migrations complete."*) break ;;
    esac

    if [ "$attempt" -ge "$MIGRATE_ATTEMPTS" ]; then
        echo "Migrations failed after ${MIGRATE_ATTEMPTS} attempts." >&2
        exit 1
    fi

    attempt=$((attempt + 1))
    echo "Migration failed, retrying in ${MIGRATE_DELAY}s (attempt ${attempt}/${MIGRATE_ATTEMPTS})..." >&2
    sleep "$MIGRATE_DELAY"
done

if [ -n "${ADMIN_EMAIL:-}" ]; then
    php spark admin:bootstrap
fi

if [ "${RUN_SEEDERS:-}" = "true" ]; then
    php spark db:seed DatabaseSeeder
fi

chown -R www-data:www-data writable

exec "$@"
