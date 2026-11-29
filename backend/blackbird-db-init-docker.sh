
#!/bin/bash

set -e

# Configuration
DB_NAME="${BLACKBIRD_DB_NAME:-blackbird_db}"
DB_USER="${BLACKBIRD_DB_USER:-blackbird}"
DB_PASSWORD="${BLACKBIRD_DB_PASSWORD:?BLACKBIRD_DB_PASSWORD is required}"

echo "[INFO] Initializing PostgreSQL..."
echo "[INFO] Database: $DB_NAME"
echo "[INFO] Application user: $DB_USER"

# Create application user
psql -v ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" \
    -v db_user="$DB_USER" \
    -v db_password="$DB_PASSWORD" <<'SQL'

SELECT format(
    'CREATE ROLE %I LOGIN PASSWORD %L',
    :'db_user',
    :'db_password'
)
WHERE NOT EXISTS (
    SELECT FROM pg_roles WHERE rolname = :'db_user'
)
\gexec

SQL

# Create application database
psql -v ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" \
    -v db_name="$DB_NAME" \
    -v db_user="$DB_USER" <<'SQL'

SELECT format(
    'CREATE DATABASE %I OWNER %I',
    :'db_name',
    :'db_user'
)
WHERE NOT EXISTS (
    SELECT FROM pg_database WHERE datname = :'db_name'
)
\gexec

SQL

echo "[SUCCESS] PostgreSQL initialization completed."
