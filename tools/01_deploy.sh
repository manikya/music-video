#!/bin/sh
# Rebuild the storyboard + animatic and publish to https://alumo.capricon.lk/storyboard/ (unlisted, noindex).
# nginx: location /storyboard/ in /etc/nginx/sites-available/alumo.capricon.lk.conf -> /opt/capricon/storyboard/
set -e
cd "$(dirname "$0")/.."
node tools/01_storyboard.mjs
rsync -az --delete --include='storyboard.html' --include='animatic.mp4' --include='cards/' --include='cards/*.png' --exclude='*' \
  01_text_storyboard/ root@187.77.127.211:/opt/capricon/storyboard/
ssh root@187.77.127.211 'cd /opt/capricon/storyboard && ln -sf storyboard.html index.html && chown -R root:root .'
curl -s -o /dev/null -w "live: %{http_code} https://alumo.capricon.lk/storyboard/\n" https://alumo.capricon.lk/storyboard/
