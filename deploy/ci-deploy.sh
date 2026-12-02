#!/usr/bin/env bash
# The only thing the CI deploy key can run on the server. Install once (as root):
#   install -m 700 deploy/ci-deploy.sh /opt/trophy-heaven/ci-deploy.sh
#   authorized_keys: command="/opt/trophy-heaven/ci-deploy.sh",restrict ssh-ed25519 AAAA... trophy-heaven-ci
# CI runs `ssh root@host deploy <sha>` and sends its short-lived GitHub token on stdin, which is
# used only to pull this release's images and is kept in a temporary Docker config.
set -euo pipefail
# A dropped CI connection must not stop a deploy halfway.
trap '' HUP

read -r verb tag extra <<<"${SSH_ORIGINAL_COMMAND:-}"
if [[ $verb != deploy || ! $tag =~ ^[0-9a-f]{7,40}$ || -n ${extra:-} ]]; then
  echo "usage: deploy <commit sha>" >&2
  exit 2
fi
IFS= read -r token

# One deploy at a time.
exec 9>/var/lock/trophy-heaven-deploy.lock
flock 9

root=/opt/trophy-heaven
cd "$root/src"
git fetch -q origin main
git checkout -q -B main "$tag"

# The stack definition follows the release; .env and the backups stay put.
cp deploy/compose.yml deploy/deploy.sh deploy/backup.sh "$root/deploy/"
cp -r deploy/caddy/. "$root/deploy/caddy/"

DOCKER_CONFIG=$(mktemp -d)
export DOCKER_CONFIG
trap 'rm -rf "$DOCKER_CONFIG"' EXIT
printf '%s' "$token" | docker login ghcr.io -u ci --password-stdin >/dev/null

cd "$root/deploy"
./deploy.sh "$tag"
