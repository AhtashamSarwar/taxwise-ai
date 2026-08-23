#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/taxwise-ai}"
CONTAINER_NAME="${CONTAINER_NAME:-taxwise-ai-production}"
IMAGE_NAME="${IMAGE_NAME:-taxwise-ai:production}"
BUNDLE_PATH="${BUNDLE_PATH:-$APP_DIR/taxwise-ai.tar.gz}"
ENV_FILE="${ENV_FILE:-$APP_DIR/.env}"

if [[ ! -f "$BUNDLE_PATH" ]]; then
  printf 'Image bundle not found: %s\n' "$BUNDLE_PATH" >&2
  exit 1
fi

if [[ ! -f "$ENV_FILE" ]]; then
  printf 'Environment file not found: %s\n' "$ENV_FILE" >&2
  exit 1
fi

docker load < "$BUNDLE_PATH"
docker tag taxwise-ai:ci "$IMAGE_NAME"
docker rm -f "$CONTAINER_NAME" 2>/dev/null || true
docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  --env-file "$ENV_FILE" \
  --publish 80:3000 \
  "$IMAGE_NAME" >/dev/null

rm -f "$BUNDLE_PATH"

for attempt in {1..30}; do
  health_status=$(docker inspect --format '{{.State.Health.Status}}' "$CONTAINER_NAME")
  if [[ "$health_status" == "healthy" ]]; then
    printf 'Deployment is healthy: %s\n' "$CONTAINER_NAME"
    exit 0
  fi
  if [[ "$health_status" == "unhealthy" || "$attempt" -eq 30 ]]; then
    docker logs "$CONTAINER_NAME"
    exit 1
  fi
  sleep 2
done