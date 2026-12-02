#!/usr/bin/env bash
# Nightly backup of what cannot be rebuilt: the database and the uploads volume.
# Cron on the server: 30 2 * * * /opt/trophy-heaven/deploy/backup.sh >> /var/log/trophy-backup.log 2>&1
# Keeps 7 daily and 4 weekly (Sunday) copies in $BACKUP_DIR. If an rclone remote named
# "offsite" exists (`rclone config`), each copy is also uploaded there and pruned to 30 days.
#
# Restore the database:
#   docker compose --env-file .env exec -T postgres pg_restore -U medusa -d trophy_heaven --clean --if-exists < db.dump
# Restore uploads:
#   docker run --rm -v trophy-heaven_uploads:/u -v "$PWD":/b alpine tar -xzf /b/uploads.tar.gz -C /u
set -euo pipefail
cd "$(dirname "$0")"

dir=${BACKUP_DIR:-/opt/trophy-heaven/backups}
stamp=$(date +%F)
out="$dir/daily/$stamp"
mkdir -p "$out" "$dir/weekly"
chmod 700 "$dir"

docker compose --env-file .env exec -T postgres pg_dump -U medusa -d trophy_heaven -Fc > "$out/db.dump.part"
mv "$out/db.dump.part" "$out/db.dump"
docker run --rm -v trophy-heaven_uploads:/u:ro -v "$out":/b alpine tar -czf /b/uploads.tar.gz -C /u .

# A dump that cannot be listed is not a backup.
docker compose --env-file .env exec -T postgres pg_restore --list < "$out/db.dump" > /dev/null

if [ "$(date +%u)" = 7 ]; then rm -rf "$dir/weekly/$stamp" && cp -r "$out" "$dir/weekly/$stamp"; fi
prune() { find "$1" -mindepth 1 -maxdepth 1 -type d | sort | head -n "-$2" | xargs -r rm -rf; }
prune "$dir/daily" 7
prune "$dir/weekly" 4

if rclone listremotes 2>/dev/null | grep -qx "offsite:"; then
  rclone copy "$out" "offsite:trophy-heaven-backups/$stamp"
  rclone delete --min-age 30d offsite:trophy-heaven-backups && rclone rmdirs --leave-root offsite:trophy-heaven-backups
  where="local + offsite"
else
  where="local only (no offsite remote)"
fi
echo "$(date -Is) backup $stamp ok, $(du -sh "$out" | cut -f1), $where"
