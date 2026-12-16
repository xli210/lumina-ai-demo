#!/usr/bin/env bash
# Guards production on the 5090: stops SpotEdit 2.0 (run.sh stop: the gateway then sends everyone to RunPod) when the box
# runs short of RAM or someone else starts using GPU 0. Runs until ./watchdog.stop exists; log in ./watchdog.log.
cd "$(dirname "$0")"
MIN_AVAIL_MB=${MIN_AVAIL_MB:-8000}
echo $$ > watchdog.pid
echo "$(date '+%F %T') start" >> watchdog.log
while [ ! -f watchdog.stop ]; do
  if [ -n "$(docker ps -q --filter name=se2-lab)" ]; then
    avail=$(free -m | awk '/Mem/{print $7}')
    pid=$(docker inspect -f '{{.State.Pid}}' se2-lab 2>/dev/null)
    foreign=""
    for p in $(nvidia-smi -i 0 --query-compute-apps=pid --format=csv,noheader); do
      pstree -p "$pid" 2>/dev/null | grep -q "($p)" || foreign="pid $p ($(ps -o user= -p "$p" 2>/dev/null))"
    done
    why=""
    [ "$avail" -lt "$MIN_AVAIL_MB" ] && why="RAM available ${avail} MB"
    [ -n "$foreign" ] && why="another process on GPU 0: $foreign"
    if [ -n "$why" ]; then
      echo "$(date '+%F %T') STOPPING SpotEdit 2.0: $why" >> watchdog.log
      ./run.sh stop >> watchdog.log 2>&1
    fi
  fi
  sleep 3
done
echo "$(date '+%F %T') stop" >> watchdog.log
rm -f watchdog.stop watchdog.pid
