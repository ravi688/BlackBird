#!/bin/sh
set -e

DB_NAME="${BLACKBIRD_DB_NAME:-blackbird_db}"
DB_USER="${BLACKBIRD_DB_USER:-blackbird}"
DB_PASSWORD="${BLACKBIRD_DB_PASSWORD:?BLACKBIRD_DB_PASSWORD is required}"

# Create user if it doesn't exist
su - postgres -c "psql -tAc \"SELECT 1 FROM pg_roles WHERE rolname='$DB_USER'\"" | grep -q 1 || \
su - postgres -c "psql -c \"CREATE USER $DB_USER WITH PASSWORD '$DB_PASS';\""

# Create database if it doesn't exist
su - postgres -c "psql -tAc \"SELECT 1 FROM pg_database WHERE datname='$DB_NAME'\"" | grep -q 1 || \
su - postgres -c "createdb -O $DB_USER $DB_NAME"

# Grant privileges
su - postgres -c "psql -c \"GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;\""
su - postgres -c "psql -c \"GRANT USAGE, CREATE ON SCHEMA public TO $DB_USER;\""
