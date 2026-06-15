#!/bin/sh
set -e

cd /app/apps/api

npx prisma migrate deploy
npx prisma db seed

exec node dist/main.js
