# Produkcijska namestitev: `smallinvasion` (GitHub Actions -> PM2 + Nginx + PostgreSQL)

Arhitektura uporablja gradnjo v GitHub Actions (`ubuntu-latest`), prenos standalone paketa z `rsync` v `/var/www/smallinvasion/releases/<id>`, atomični preklop simbolne povezave `current`, PM2 nadzor na `127.0.0.1:3010` in obstoječi Nginx + PostgreSQL na VPS-u.

---

## 1. Enkratna priprava VPS-a

1. **Struktura map in `shared/.env`:**
   Na VPS-u kot deploy uporabnik (z dostopom do `/var/www`) zaženi:
   ```bash
   bash deploy-pm2-nginx/init-vps.sh
   nano /var/www/smallinvasion/shared/.env
   ```
   V `/var/www/smallinvasion/shared/.env` vpiši pravo geslo za PostgreSQL (`DATABASE_URI`), e-poštne podatke in začetni `SEED_ADMIN_PASSWORD`. Skripta je že zgenerirala varen `PAYLOAD_SECRET` in nastavila `chmod 600`.

2. **Izolirana PostgreSQL baza:**
   Zaženi `sudo -u postgres psql` in izvedi SQL blok, ki ga izpiše `init-vps.sh` (ustvari vlogo `smallinvasion_app` in bazo `smallinvasion_db` z `REVOKE ALL ... FROM PUBLIC`).

3. **PM2 rotacija dnevnikov in samodejni zagon:**
   ```bash
   pm2 install pm2-logrotate
   pm2 startup
   ```

4. **Nginx in SSL certifikat:**
   ```bash
   sudo cp deploy-pm2-nginx/nginx-smallinvasion.conf /etc/nginx/sites-available/smallinvasion.com.conf
   sudo ln -sfn /etc/nginx/sites-available/smallinvasion.com.conf /etc/nginx/sites-enabled/smallinvasion.com.conf
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d smallinvasion.com -d www.smallinvasion.com
   ```

---

## 2. Nastavitve v GitHub repozitoriju (`Settings -> Secrets and variables -> Actions`)

### Obvezni **Repository Secrets**:
- `VPS_HOST` — IP naslov ali gostiteljsko ime VPS-a
- `VPS_USER` — SSH uporabnik na VPS-u (z dovoljenji za `/var/www/smallinvasion` in `pm2`)
- `VPS_SSH_KEY` — zasebni SSH ključ (OpenSSH format) za prijavo brez gesla
- `VPS_SSH_PORT` *(opcijsko)* — SSH vrata, če niso privzeta `22`

### Opcijske **Repository Variables**:
- `VPS_APP_DIR` — privzeto `/var/www/smallinvasion`
- `APP_PORT` — privzeto `3010`
- `NEXT_PUBLIC_SITE_URL` — privzeto `https://smallinvasion.com`

---

## 3. Prva objava, nadzor in ročni 2-sekundni rollback

1. **Prvi potisk v produkcijo:**
   ```bash
   git push origin main
   ```
   Workflow `.github/workflows/deploy.yml` samodejno zgradi paket, ga prenese z `rsync`, preklopi `current` in preveri `http://127.0.0.1:3010/api/health`. Če healthcheck ne uspe v 30 s, se samodejno povrne prejšnja različica.

2. **Preverjanje dnevnikov in stanja PM2 na VPS-u:**
   ```bash
   pm2 status
   pm2 logs smallinvasion --lines 100
   curl -fsS http://127.0.0.1:3010/api/health
   ```

3. **Ročni 2-sekundni rollback (če je potreben po izdaji):**
   ```bash
   ls -1 /var/www/smallinvasion/releases
   ln -sfn /var/www/smallinvasion/releases/<PREJSNJI_ID> /var/www/smallinvasion/current
   pm2 reload /var/www/smallinvasion/current/ecosystem.config.cjs --update-env
   ```
