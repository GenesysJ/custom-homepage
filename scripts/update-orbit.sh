#!/bin/sh
set -eu

PATH="${PATH:-/usr/bin:/bin}:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
export PATH

IMAGE="ghcr.io/genesysj/custom-homepage"
SERVICE="orbit-personal-cloud"
CONTAINER="orbit-personal-cloud"
HEALTH_TIMEOUT_SECONDS="${ORBIT_UPDATE_HEALTH_TIMEOUT:-60}"
POLL_INTERVAL_SECONDS=2

case "$HEALTH_TIMEOUT_SECONDS" in
  ''|*[!0-9]*)
    echo "ORBIT_UPDATE_HEALTH_TIMEOUT must be a positive integer." >&2
    exit 2
    ;;
esac
if [ "$HEALTH_TIMEOUT_SECONDS" -lt 1 ]; then
  echo "ORBIT_UPDATE_HEALTH_TIMEOUT must be greater than zero." >&2
  exit 2
fi

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_DIR=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
cd "$PROJECT_DIR"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker CLI was not found in PATH." >&2
  exit 127
fi
if ! docker compose version >/dev/null 2>&1; then
  echo "Docker Compose v2 is required." >&2
  exit 127
fi

# Avoid overlapping scheduled/manual runs without keeping a process alive.
LOCK_DIR="${TMPDIR:-/tmp}/orbit-personal-cloud-update.lock"
if ! mkdir "$LOCK_DIR" 2>/dev/null; then
  echo "An ORBIT update is already running; skipping."
  exit 0
fi
trap 'rmdir "$LOCK_DIR" 2>/dev/null || true' 0
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

wait_for_http() {
  started_at=$(date +%s)
  while :; do
    if docker exec "$CONTAINER" wget -T 2 -q -O /dev/null http://127.0.0.1:10000/api/health; then
      return 0
    fi
    now=$(date +%s)
    if [ "$((now - started_at))" -ge "$HEALTH_TIMEOUT_SECONDS" ]; then
      return 1
    fi
    sleep "$POLL_INTERVAL_SECONDS"
  done
}

restore_previous() {
  if ! docker image inspect "$IMAGE:rollback" >/dev/null 2>&1; then
    echo "No previous local image is available for automatic rollback." >&2
    return 1
  fi

  echo "Restoring the previously running ORBIT image..."
  if ! ORBIT_IMAGE_TAG=rollback docker compose up -d --no-build "$SERVICE"; then
    echo "Automatic rollback could not recreate the previous container." >&2
    return 1
  fi

  if wait_for_http; then
    echo "Previous ORBIT image restored and HTTP health check passed."
    return 0
  fi

  echo "The previous image was restored, but its HTTP health check did not pass." >&2
  return 1
}

# Keep the exact image currently used by the container before moving latest.
CURRENT_IMAGE_ID=$(docker inspect --format='{{.Image}}' "$CONTAINER" 2>/dev/null || true)
if [ -n "$CURRENT_IMAGE_ID" ]; then
  docker image tag "$CURRENT_IMAGE_ID" "$IMAGE:rollback"
  echo "Saved the currently deployed image as the local rollback tag."
elif docker image inspect "$IMAGE:latest" >/dev/null 2>&1; then
  docker image tag "$IMAGE:latest" "$IMAGE:rollback"
  echo "Saved the cached latest image as the local rollback tag."
fi

echo "Pulling the latest verified ORBIT image from GHCR..."
ORBIT_IMAGE_TAG=latest docker compose pull "$SERVICE"

echo "Applying the latest ORBIT image..."
if ! ORBIT_IMAGE_TAG=latest docker compose up -d --no-build --remove-orphans "$SERVICE"; then
  echo "The latest image could not be started; attempting rollback." >&2
  restore_previous || true
  exit 1
fi

echo "Checking the local HTTP health endpoint..."
if wait_for_http; then
  echo "ORBIT is updated and responding normally."
  exit 0
fi

echo "The updated image did not pass its HTTP health check; attempting rollback." >&2
restore_previous || true
exit 1
