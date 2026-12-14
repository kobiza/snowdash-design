#!/bin/sh
# Copy kit/ to a new .fresh/kit-<timestamp>/ and print the studio URL that loads it (gets around the module cache).
cd "$(dirname "$0")" && d=".fresh/kit-$(date +%s)" && mkdir -p "$d" && cp kit/*.js "$d/" && echo "http://127.0.0.1:8793/index.html?kit=$d&t=$(date +%s)"
