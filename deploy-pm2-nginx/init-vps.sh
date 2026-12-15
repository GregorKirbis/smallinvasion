#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${1:-/srv/apps/smallinvasion}"
ENV_FILE="$APP_DIR/shared/.env"

echo "==> Creating directory structure in $APP_DIR"
mkdir -p "$APP_DIR/releases" "$APP_DIR/shared/uploads" "$APP_DIR/shared/logs"

if [ -f "$ENV_FILE" ]; then
  echo "==> $ENV_FILE already exists (skipping generation to preserve secrets)."
else
  GENERATED_SECRET="$(openssl rand -hex 32)"
  cat > "$ENV_FILE" <<EOF
# PostgreSQL (zamenjaj REPLACE_WITH_STRONG_PASSWORD z geslom iz spodnjega SQL ukaza)
DATABASE_URI=postgresql://smallinvasion_app:REPLACE_WITH_STRONG_PASSWORD@127.0.0.1:5432/smallinvasion_db

# Payload CMS (>= 3.90.0) naključni kriptografski ključ
PAYLOAD_SECRET=${GENERATED_SECRET}

# Javni kanonični URL in indeksacija
NEXT_PUBLIC_SITE_URL=https://smallinvasion.com
SITE_NOINDEX=false

# Trajna pot za medije
MEDIA_STATIC_DIR=${APP_DIR}/shared/uploads

# Opcijski e-poštni rele za obrazce (resend | postmark | none)
MAIL_RELAY_PROVIDER=resend
MAIL_RELAY_API_KEY=REPLACE_WITH_API_KEY
TRANSMIT_TO_EMAIL=signal@smallinvasion.com
TRANSMIT_FROM_EMAIL=uplink@smallinvasion.com

# Začetni admin uporabnik (geslo spremeni takoj po prvem zagonu)
SEED_ADMIN_EMAIL=admin@smallinvasion.com
SEED_ADMIN_PASSWORD=REPLACE_WITH_ADMIN_PASSWORD

# Omejitve za Node 22 / PM2
HOSTNAME=127.0.0.1
PORT=3010
NODE_OPTIONS=--max-old-space-size=220
EOF
  chmod 600 "$ENV_FILE"
  echo "==> Created template $ENV_FILE (chmod 600). Edit DATABASE_URI and mail/seed values before first deploy!"
fi

cat <<'SQL'

======================================================================
1) ENKRATNA PRIPRAVA POSTGRESQL BAZE (zaženi kot uporabnik postgres):
   sudo -u postgres psql
======================================================================
CREATE USER smallinvasion_app WITH PASSWORD 'ZAMENJAJ_Z_MOCNIM_GESLOM';
CREATE DATABASE smallinvasion_db OWNER smallinvasion_app;
REVOKE ALL ON DATABASE smallinvasion_db FROM PUBLIC;
GRANT ALL PRIVILEGES ON DATABASE smallinvasion_db TO smallinvasion_app;
\c smallinvasion_db
GRANT ALL ON SCHEMA public TO smallinvasion_app;

======================================================================
2) PRIPOROCENA NASTAVITEV PM2 ROTACIJE DNEVNIKOV IN SAMODEJNEGA ZAGONA:
======================================================================
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 20M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
pm2 startup
SQL
