---
# Copy this file to dictionary/terms/<word>.md (lower case, "-" for spaces).

word: example
part_of_speech: noun          # noun | verb | adjective | adverb | preposition | conjunction | pronoun | article
status: approved              # approved | not-approved

# --- For an approved word ---
category: general             # general | defined-term
meaning: "One meaning only, written in CCyE-200."

# --- For a word that is not approved (delete "category" and "meaning") ---
# alternative: other-word     # an approved word that exists in dictionary/terms/

examples:
  approved:
    - "A sentence that uses the word correctly."
  not_approved:
    - "A sentence that uses the word incorrectly, or uses a word that is not approved."

# --- For a defined term only: one entry for each source ---
mappings:
  - source: "ISO/IEC 27000"
    ref: "clause number"
    relationship: intersects-with   # equal | subset-of | superset-of | intersects-with | not-related
    note: "Why the relationship is this one."
---

Free notes for contributors. This text is not built into the standard.
