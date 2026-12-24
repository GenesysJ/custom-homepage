#!/bin/sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
TEMP_DIR=$(mktemp -d)
trap 'rm -rf "$TEMP_DIR"' 0 HUP INT TERM

BIN_DIR="$TEMP_DIR/bin"
PROJECT_DIR="$TEMP_DIR/project"
mkdir -p "$BIN_DIR" "$PROJECT_DIR/scripts" "$TEMP_DIR/locks"
cp "$ROOT_DIR/scripts/update-orbit.sh" "$PROJECT_DIR/scripts/update-orbit.sh"

cat > "$BIN_DIR/docker" <<'DOCKER'
#!/bin/sh
set -eu
printf '%s|%s\n' "${ORBIT_IMAGE_TAG:-}" "$*" >> "$DOCKER_CALLS"

case "$1" in
  compose)
    case "$2" in
      version) exit 0 ;;
      pull) [ "${ORBIT_IMAGE_TAG:-}" = "latest" ] ;;
      up)
        case "${ORBIT_IMAGE_TAG:-}" in
          latest) printf '%s\n' latest > "$DOCKER_STATE" ;;
          rollback) printf '%s\n' rollback > "$DOCKER_STATE" ;;
          *) exit 1 ;;
        esac
        ;;
      *) exit 1 ;;
    esac
    ;;
  inspect)
    printf '%s\n' 'sha256:previous-image'
    ;;
  image)
    case "$2" in
      inspect) [ -f "$ROLLBACK_MARKER" ] ;;
      tag) touch "$ROLLBACK_MARKER" ;;
      *) exit 1 ;;
    esac
    ;;
  exec)
    if [ "$TEST_HEALTH_MODE" = "healthy" ]; then
      exit 0
    fi
    if [ "$(cat "$DOCKER_STATE" 2>/dev/null || true)" = "rollback" ]; then
      exit 0
    fi
    exit 1
    ;;
  *) exit 1 ;;
esac
DOCKER
chmod +x "$BIN_DIR/docker"

cat > "$BIN_DIR/sleep" <<'SLEEP'
#!/bin/sh
exit 0
SLEEP
chmod +x "$BIN_DIR/sleep"

run_update() {
  mode="$1"
  calls="$2"
  state="$3"
  marker="$4"
  output="$5"

  PATH="$BIN_DIR:$PATH" \
  DOCKER_CALLS="$calls" \
  DOCKER_STATE="$state" \
  ROLLBACK_MARKER="$marker" \
  TEST_HEALTH_MODE="$mode" \
  TMPDIR="$TEMP_DIR/locks" \
  ORBIT_UPDATE_HEALTH_TIMEOUT=4 \
    sh "$PROJECT_DIR/scripts/update-orbit.sh" >"$output" 2>&1
}

# A healthy update pulls latest, deploys it, and leaves the old image tagged for rollback.
SUCCESS_CALLS="$TEMP_DIR/success.calls"
SUCCESS_STATE="$TEMP_DIR/success.state"
SUCCESS_MARKER="$TEMP_DIR/success.rollback"
run_update healthy "$SUCCESS_CALLS" "$SUCCESS_STATE" "$SUCCESS_MARKER" "$TEMP_DIR/success.log"
grep -F 'latest|compose pull orbit-personal-cloud' "$SUCCESS_CALLS" >/dev/null
grep -F 'latest|compose up -d --no-build --remove-orphans orbit-personal-cloud' "$SUCCESS_CALLS" >/dev/null
grep -F 'sha256:previous-image|image tag sha256:previous-image ghcr.io/genesysj/custom-homepage:rollback' "$SUCCESS_CALLS" >/dev/null
grep -F 'ORBIT is updated and responding normally.' "$TEMP_DIR/success.log" >/dev/null
printf '%s\n' 'Updater success path passed.'

# A failed latest image is reverted to the previously running image.
FAIL_CALLS="$TEMP_DIR/failure.calls"
FAIL_STATE="$TEMP_DIR/failure.state"
FAIL_MARKER="$TEMP_DIR/failure.rollback"
if run_update rollback "$FAIL_CALLS" "$FAIL_STATE" "$FAIL_MARKER" "$TEMP_DIR/failure.log"; then
  echo "The failing-update scenario unexpectedly returned success." >&2
  exit 1
fi
grep -F 'rollback|compose up -d --no-build orbit-personal-cloud' "$FAIL_CALLS" >/dev/null
grep -F 'Previous ORBIT image restored and HTTP health check passed.' "$TEMP_DIR/failure.log" >/dev/null
[ "$(cat "$FAIL_STATE")" = "rollback" ]
printf '%s\n' 'Automatic rollback path passed.'
