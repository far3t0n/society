#!/bin/bash
# idle_logger.sh — логгер простоя крона: start | end | report
# Формат: START <ISO> / END <ISO> DURATION <N>s IDLE <N>s
# IDLE = 60s - DURATION (крон раз в минуту)
# Ротация: >1000 строк → tail -500 (осталось только последние)
# Только bash + date + awk
LOG="/home/u/society/logs/idle.log"
INTERVAL=60
MAX_LINES=1000

mkdir -p "$(dirname "$LOG")"

rotate() {
    if [ -f "$LOG" ] && [ "$(wc -l < "$LOG")" -gt "$MAX_LINES" ]; then
        tail -n 500 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"  # ротация: оставить последние 500
    fi
}

cmd="${1:-report}"

case "$cmd" in
    start)
        rotate
        echo "START $(date -u +%Y-%m-%dT%H:%M:%S)" >> "$LOG"
        ;;
    end)
        rotate
        ts="$(date -u +%Y-%m-%dT%H:%M:%S)"
        # последний START без END после него
        start_ts="$(awk '{if($1=="END") seen_end=1; if($1=="START" && !seen_end) s=$2} END{print s}' "$LOG")"
        if [ -n "$start_ts" ]; then
            dur=$(( $(date -u -d "$ts" +%s) - $(date -u -d "$start_ts" +%s) ))
        else
            dur=0
        fi
        idle=$(( INTERVAL - dur ))
        echo "END $ts DURATION ${dur}s IDLE ${idle}s" >> "$LOG"
        ;;
    report)
        if [ ! -f "$LOG" ]; then
            echo "нет лога: $LOG"
            exit 0
        fi
        echo "последние 10 записей:"
        tail -n 10 "$LOG"
        # средний DURATION по парам START→END
        avg="$(awk '/^START/{s=$2} /^END/{d=$4; sub(/s$/,"",d); sum+=d; n++} END{if(n>0) printf "%ds", int(sum/n); else print "нет END"}' "$LOG")"
        echo "средний DURATION: $avg"
        ;;
    *)
        echo "использование: idle_logger.sh {start|end|report}" >&2
        exit 1
        ;;
esac
