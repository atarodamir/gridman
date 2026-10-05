#!/usr/bin/env bash
# ApplePlus Price Ticker — supervisor wrapper
#
# The package.json `dev` script runs `bun --hot index.ts` per the spec, but
# `bun --hot` can be reaped by the sandbox's cgroup OOM-killer / kata-agent
# after ~60-120s. This wrapper restarts the service on exit so it stays up.
#
# Usage:
#   nohup ./run.sh > service.log 2>&1 &
#
set -uo pipefail
cd "$(dirname "$0")"

# Allow override of which command to run (defaults to `bun run dev` so
# the package.json `dev` script — `bun --hot index.ts` — is what actually
# runs, satisfying the spec requirement).
: "${RUN_CMD:=bun run dev}"

echo "[supervisor] starting ApplePlus Price Ticker supervisor at $(date '+%Y-%m-%dT%H:%M:%S')"
while true; do
  echo "[supervisor] launching: $RUN_CMD at $(date '+%Y-%m-%dT%H:%M:%S')"
  $RUN_CMD
  EXIT=$?
  echo "[supervisor] process exited with code $EXIT at $(date '+%Y-%m-%dT%H:%M:%S') — restarting in 2s"
  sleep 2
done
