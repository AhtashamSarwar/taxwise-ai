#!/usr/bin/env bash
set -euo pipefail

if [[ "$(id -u)" -eq 0 ]]; then
  SUDO=""
else
  SUDO="sudo"
fi

$SUDO apt-get update
$SUDO apt-get install -y ca-certificates docker.io
$SUDO systemctl enable --now docker
$SUDO usermod -aG docker "$USER"

$SUDO install -d -m 750 -o "$USER" -g docker /opt/taxwise-ai
$SUDO install -m 640 -o "$USER" -g docker /dev/null /opt/taxwise-ai/.env

printf '%s\n' "Docker is installed. Log out and back in so the docker group membership takes effect."
printf '%s\n' "Create /opt/taxwise-ai/.env with OPENAI_API_KEY, OPENAI_API_URL, and OPENAI_MODEL as needed."