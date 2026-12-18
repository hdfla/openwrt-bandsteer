#!/bin/sh
# Bandsteer Daemon - Polls UCI dynamically for resilience
while true; do
    ENABLED=$(/sbin/uci -q get bandsteer.config.enabled)
    INTERVAL=$(/sbin/uci -q get bandsteer.config.interval)
    INTERVAL=${INTERVAL:-60}

    if [ "$ENABLED" = "1" ]; then
        /usr/bin/bandsteer
    fi
    
    sleep "$INTERVAL"
done