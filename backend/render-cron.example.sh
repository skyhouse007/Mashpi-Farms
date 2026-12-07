#!/bin/sh
# Render Cron Job (daily): POST to sync curated + Mashpi + discover caches.
# Set CRON_SECRET in Render env and match x-cron-secret below.
# Schedule: 0 3 * * *  (03:00 UTC daily)
curl -sf -X POST "${API_URL}/api/cron/sync-nearby" \
  -H "x-cron-secret: ${CRON_SECRET}"