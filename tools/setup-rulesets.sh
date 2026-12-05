#!/usr/bin/env sh
# Creates or updates the rulesets that protect main, from .github/rulesets/*.json.
# Needs the GitHub CLI (gh), signed in as a repository admin, run from the repository root.
# Safe to run again: a ruleset with the same name is updated, not duplicated.
set -eu

repo="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"

for file in .github/rulesets/*.json; do
  name="$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).name)' "$file")"
  id="$(gh api "repos/$repo/rulesets" --jq ".[] | select(.name == \"$name\") | .id")"
  if [ -n "$id" ]; then
    gh api --method PUT "repos/$repo/rulesets/$id" --input "$file" --jq '"updated: \(.name) (\(.id))"'
  else
    gh api --method POST "repos/$repo/rulesets" --input "$file" --jq '"created: \(.name) (\(.id))"'
  fi
done
