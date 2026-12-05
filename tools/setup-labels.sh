#!/usr/bin/env sh
# Creates or updates every label that the workflows and issue forms use.
# Needs the GitHub CLI (gh), signed in, run from inside the repository.
# Safe to run again: --force updates labels that already exist.
set -eu

label() { gh label create "$1" --color "$2" --description "$3" --force; }

# Release labels (one per pull request)
label "release:patch" 0E8A16 "Typos, wording, examples"
label "release:minor" FBCA04 "Alterations and restructures"
label "release:major" B60205 "Major changes and additions"
label "release:none"  CCCCCC "No release"

# Issue types (set by the issue forms)
label "dictionary"     1D76DB "Part 2: words and defined terms"
label "meaning-change" B60205 "Changes or removes a meaning"
label "rule"           5319E7 "Part 1: writing rules"
label "concordance"    006B75 "Part 3: mappings to ISO/IEC, NIST, NIS2"
label "erratum"        D4C5F9 "Error in a published issue"
label "example"        C2E0C6 "Real-world example for Annex A or B"
label "tooling"        BFD4F2 "Build, validator, PDF or workflows"
label "proposal"       FEF2C0 "Proposed addition to the standard"

# Triage
label "needs-triage"   EDEDED "Not yet reviewed by a maintainer"
label "accepted"       0E8A16 "Accepted for a future issue"
label "deferred"       C5DEF5 "Not now, maybe later"
