#!/usr/bin/env bash
# Builds the website here and puts it on the server (see README.md, "Deployment").
set -euo pipefail

readonly SITE=https://oualid.dev
readonly TARGET=web@oualid.dev
# In the home folder of the user on the server. The Caddy there serves this folder.
readonly REMOTE=oualid-website/site

die() {
  printf 'deploy: %s\n' "$*" >&2
  exit 1
}

(($# == 0)) || die "usage: $0"

cd -- "$(dirname -- "$(readlink -f -- "${BASH_SOURCE[0]}")")/.."

# The PC and the laptop both deploy. Neither may put an older or unpushed version online.
git fetch --quiet origin main || die "cannot fetch origin/main"
[[ -z $(git status --porcelain) ]] || die "there are uncommitted changes"
[[ $(git rev-parse HEAD) == "$(git rev-parse FETCH_HEAD)" ]] ||
  die "this is not the current main of GitHub: pull or push first"

# Before the build, so a missing key shows at once.
# shellcheck disable=SC2029  # the folder is a constant of this script
ssh "$TARGET" "mkdir -p -- $REMOTE" || die "cannot prepare the folder on $TARGET, see above"

# Also after a pull that changed the dependencies.
[[ node_modules/.package-lock.json -nt package-lock.json ]] || npm ci
npm run build -- --configuration production

# index.html goes last and old files are deleted after it, so a page never
# arrives before its scripts.
readonly BUILD=dist/oualid-o-website/browser
[[ -s $BUILD/index.html ]] || die "the build has no index.html"
readonly RSYNC=(rsync -rlpt '--chmod=D755,F644')
"${RSYNC[@]}" --exclude=/index.html "$BUILD/" "$TARGET:$REMOTE/"
"${RSYNC[@]}" --delete-after "$BUILD/" "$TARGET:$REMOTE/"

# The site must now answer with exactly the page that was built.
curl -fsS --max-time 15 "$SITE/" | cmp -s - "$BUILD/index.html" ||
  die "the files are on the server, but $SITE does not show the new version"
printf 'deploy: ok, %s shows version %s\n' "$SITE" "$(node -p 'require("./package.json").version')"
