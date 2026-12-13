#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
if [[ ! -f dist/index.html || ! -f dist/amg-gt-black-series.glb ]]; then
  print 'Missing build. Run npm ci and npm run build in the project folder.'
  read -k 1
  exit 1
fi
exec node tools/server.mjs "$@"
