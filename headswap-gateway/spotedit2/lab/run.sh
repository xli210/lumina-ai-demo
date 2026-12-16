#!/usr/bin/env bash
# SpotEdit 2.0 on the lab 5090's GPU 0, reached by the gateway through a Cloudflare Tunnel (no open port).
#   ./run.sh patch        once per image: copies photo.py/fastface.py out of IMAGE and applies klein-memory.patch -> patch/
#   ./run.sh start        worker (GPU 0 only, memory capped) + key-checking front + tunnel
#   ./run.sh stop         stops and removes all three (RunPod takes over at the gateway's next health check)
#   ./run.sh status
# Needs lab.env next to it (chmod 600, never committed):
#   SF_LAB_KEY=<same value as the gateway's SF_LAB_KEY>
#   TUNNEL_TOKEN=<named tunnel's token>   (fixed hostname; the gateway then gets SF_LAB_URL), or leave it out for a quick
#     tunnel (trycloudflare.com, a new URL on every restart): se2-urlpub tells the gateway the URL (POST /api/lab/url)
#   GATEWAY=https://headswap-gateway.onrender.com/se2
set -euo pipefail
cd "$(dirname "$0")"
IMAGE=${IMAGE:-ghcr.io/yunanwu2168/facialedit:20261216-f13}
GPU=${GPU:-0}
MEM=${MEM:-24g}            # cap incl. page cache; the worker's own memory is ~4 GB with the patch (measured 2026-12-16)
# klein-memory.patch: Klein (FLUX.2-klein, 15.8 GB) is not copied to pinned RAM (31 GB -> ~4 GB own memory; its file pages
# are page cache the kernel can take back) and stays on the GPU between edits, dropped before every TrueEdit step.
WORKER_PORT=8000 FRONT_PORT=8010
set -a; . ./lab.env; set +a

gpu_free() {
  local used; used=$(nvidia-smi -i "$GPU" --query-gpu=memory.used --format=csv,noheader,nounits)
  local apps; apps=$(nvidia-smi -i "$GPU" --query-compute-apps=pid --format=csv,noheader | wc -l)
  [ "$used" -lt 1000 ] && [ "$apps" -eq 0 ] || { echo "GPU $GPU is in use ($used MiB, $apps processes): not starting" >&2; return 1; }
}

case "${1:-}" in
patch)
  mkdir -p patch klein
  cid=$(docker create "$IMAGE")
  docker cp "$cid:/opt/facialedit/photo.py" patch/photo.py; docker cp "$cid:/opt/facialedit/fastface.py" patch/fastface.py
  docker rm "$cid" >/dev/null
  sed -i 's/\r$//' patch/photo.py patch/fastface.py
  (cd patch && patch -p1 --no-backup-if-mismatch < ../klein-memory.patch)
  python3 -c "import ast; [ast.parse(open(f).read()) for f in ('patch/photo.py', 'patch/fastface.py')]" && echo "patched for $IMAGE"
  ;;
start)
  [ -f patch/photo.py ] && [ -f patch/fastface.py ] || { echo "run ./run.sh patch first" >&2; exit 1; }
  gpu_free
  kill -0 "$(cat watchdog.pid 2>/dev/null)" 2>/dev/null || { rm -f watchdog.stop; nohup "$PWD/watchdog.sh" >/dev/null 2>&1 & }
  # no restart policy: after a reboot (no watchdog running yet) the lab stays off and the gateway uses RunPod
  docker run -d --name se2-lab --gpus "\"device=$GPU\"" \
    --memory "$MEM" --memory-swap "$MEM" --shm-size 8g \
    -e HEALTH_CHECK_PATH=/ping -e HOST=127.0.0.1 -e PORT=$WORKER_PORT -e PORT_HEALTH=$WORKER_PORT \
    -e KLEIN_PIN=0 -e KLEIN_RESIDENT=1 \
    -e MALLOC_MMAP_MAX_=65536 -e MALLOC_TOP_PAD_=268435456 -e MALLOC_TRIM_THRESHOLD_=268435456 \
    -e NUMPY_MADVISE_HUGEPAGE=0 -e TRUEEDIT_DIT_FP32OUT=0 \
    -v "$PWD/klein:/tmp/klein" \
    -v "$PWD/patch/photo.py:/opt/facialedit/photo.py:ro" -v "$PWD/patch/fastface.py:/opt/facialedit/fastface.py:ro" \
    --network host "$IMAGE"
  docker run -d --name se2-front --restart unless-stopped --network host --memory 256m \
    -e SF_LAB_KEY -e FRONT_PORT=$FRONT_PORT -e WORKER_PORT=$WORKER_PORT \
    -v "$PWD/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2-alpine
  if [ -n "${TUNNEL_TOKEN:-}" ]; then
    docker run -d --name se2-tunnel --restart unless-stopped --network host --memory 256m -e TUNNEL_TOKEN \
      cloudflare/cloudflared:latest tunnel --no-autoupdate run
  else
    docker run -d --name se2-tunnel --restart unless-stopped --network host --memory 256m \
      cloudflare/cloudflared:latest tunnel --no-autoupdate --metrics 127.0.0.1:20241 --url http://127.0.0.1:$FRONT_PORT
    docker run -d --name se2-urlpub --restart unless-stopped --network host --memory 256m -e SF_LAB_KEY -e GATEWAY \
      -v "$PWD/publish_url.py:/publish_url.py:ro" --entrypoint python3 "$IMAGE" -u /publish_url.py
    sleep 10; docker logs se2-urlpub 2>&1 | tail -2
  fi
  ;;
stop)
  docker rm -f se2-urlpub se2-tunnel se2-front se2-lab 2>/dev/null || true
  if [ -z "${TUNNEL_TOKEN:-}" ]; then        # no URL: the gateway sends everyone to RunPod at once
    curl -s -m 20 -X POST "$GATEWAY/api/lab/url" -H "X-Lab-Key: $SF_LAB_KEY" -H "Content-Type: application/json" -d '{"url": ""}'; echo
  fi
  ;;
status)
  docker ps -a --filter name=se2- --format '{{.Names}} {{.Status}}'
  curl -s http://127.0.0.1:20241/quicktunnel; echo
  curl -s -o /dev/null -w 'worker /ping %{http_code}\n' http://127.0.0.1:$WORKER_PORT/ping || true
  curl -s -o /dev/null -w 'front without key %{http_code}\n' http://127.0.0.1:$FRONT_PORT/ping || true
  ;;
*) echo "usage: $0 start|stop|status" >&2; exit 2 ;;
esac
