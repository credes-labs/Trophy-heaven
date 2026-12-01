#!/usr/bin/env bash
# Deploys one image tag on the server: deploy/deploy.sh <tag>
# Staged on purpose. A plain `docker compose up -d` stops the running apps first and leaves
# the site waiting for migrations. If a new container is unhealthy, the previous tag is
# restored; migrations are not undone, so keep them backwards compatible.
set -euo pipefail
cd "$(dirname "$0")"

new=${1:?usage: deploy.sh <image tag>}
env_file=${ENV_FILE:-.env}
read -r -a extra <<<"${COMPOSE_EXTRA:-}"
dc() { docker compose -f compose.yml "${extra[@]}" --env-file "$env_file" "$@"; }
previous=$(sed -n 's/^IMAGE_TAG=//p' "$env_file")

swap() {
  IMAGE_TAG=$1 dc up -d --no-deps --wait --wait-timeout 180 medusa &&
    IMAGE_TAG=$1 dc up -d --no-deps --wait --wait-timeout 90 storefront
}

export IMAGE_TAG=$new
if [ "${SKIP_PULL:-}" != 1 ]; then dc pull --quiet medusa storefront; fi
dc up -d --wait postgres redis meilisearch
dc up -d --no-deps caddy
dc exec -T caddy caddy reload --config /etc/caddy/Caddyfile
dc run --rm -T medusa-migrate

if ! swap "$new"; then
  echo "deploy: $new is unhealthy" >&2
  IMAGE_TAG=$new dc logs --tail 60 medusa storefront >&2 || true
  if [ -n "$previous" ] && [ "$previous" != "$new" ]; then
    echo "deploy: restoring $previous" >&2
    swap "$previous"
  fi
  exit 1
fi

sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$new/" "$env_file"
# Our own images older than a week go; recent ones stay so a rollback needs no download.
docker image prune -af --filter "until=168h" \
  --filter "label=org.opencontainers.image.source=https://github.com/credes-labs/Trophy-heaven" >/dev/null
echo "deploy: $new is live"
