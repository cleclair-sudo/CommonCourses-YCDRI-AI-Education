#!/bin/sh
set -eu

mkdir -p /app/plugins/.persisted-data
cp -a /opt/plugins-template/. /app/plugins/

if [ ! -e /app/data ]; then
    ln -s /app/plugins/.persisted-data /app/data
fi

exec "$@"
