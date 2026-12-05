#!/bin/sh
# Rebuild the three.js previz and publish it to https://alumo.capricon.lk/previz/ (unlisted, noindex).
# nginx: location /previz/ in /etc/nginx/sites-available/alumo.capricon.lk.conf -> /opt/capricon/previz/
set -e
cd "$(dirname "$0")/.."
node tools/02_export_previz.mjs
(cd 02_previz_threejs && npm run build)
rsync -az --delete 02_previz_threejs/dist/ root@187.77.127.211:/opt/capricon/previz/
ssh root@187.77.127.211 'chown -R root:root /opt/capricon/previz'
curl -s -o /dev/null -w "live: %{http_code} https://alumo.capricon.lk/previz/\n" https://alumo.capricon.lk/previz/
