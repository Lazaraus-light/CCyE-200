# Contributing to CCyE-200

## Start with an issue

Open an issue before you write a large change. Each type of proposal has its own form:

| Form | Use it for |
|---|---|
| Propose a word or defined term | A new entry in the dictionary (Part 2) |
| Change or remove a meaning | A change to an existing entry. This is the most serious type of change. |
| Propose or change a writing rule | A rule in Part 1 |
| Concordance mapping | How a defined term relates to ISO/IEC, NIST or NIS2 (Part 3) |
| Error in the text | A typo, an unclear sentence or a broken reference |
| Submit a real-world example | Text for the examples in Annex B or the templates in Annex A |
| Tooling or workflow problem | The build, the validator, the PDF or a workflow |

For a vulnerability in the tools or workflows, follow [SECURITY.md](SECURITY.md). Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## How a change gets released

Every change follows the same path: **issue → branch → pull request → `main`**.

1. Open an issue (or use an existing one).
2. Make your change on a branch. Name it after the issue, for example `42-access-control` (the "Create a branch" link on the issue does this for you).
3. Open a pull request to `main`. Write `Closes #<issue number>` in the description.
4. Add **exactly one** release label to the pull request (see the table below).
5. The checks run on the pull request: `test` (the tools), `validate` (the dictionary, the label and the build) and `linked-issue` (the pull request closes an issue).
6. A maintainer reviews the pull request. It can be merged when all checks pass and a code owner has approved it.
7. When the pull request is merged, `release.yml` calculates the next issue number from the latest tag and the label. It builds the document and publishes a GitHub release called "CCyE-200, Issue x.y.z".

### Rules for `main`

`main` is protected by two rulesets (in [`.github/rulesets/`](.github/rulesets/), applied with `tools/setup-rulesets.sh`):

- **No direct pushes.** Every change reaches `main` through a pull request.
- **No force pushes**, and `main` cannot be deleted. Nobody can bypass this, not even an admin.
- **Checks must pass:** `test`, `validate` and `linked-issue`, on a branch that is up to date with `main`.
- **Review:** one approval from a code owner. A new push dismisses earlier approvals, and every review thread must be resolved. Repository admins can merge their own pull requests without an approval, but the checks still apply.

Dependabot pull requests do not need an issue.

No commit changes a version number by hand. The version comes only from git tags (`v0.1.0`, `v0.1.1`, …).

## Versioning

| Label | Bump | Use it for |
|---|---|---|
| `release:patch` | x.y.**z+1** | Minor changes: typos, wording, formatting, new examples |
| `release:minor` | x.**y+1**.0 | Alterations and restructures: rules reworded or moved, sections reorganised |
| `release:major` | **x+1**.0.0 | Major changes and additions: new rules, new words, new sections |
| `release:none` | No release | Changes to the repository only: README, tools, workflows |

**A change to the meaning of a word, or the removal of a word, is always `release:major`.** Such a change can make documents that were written to an earlier issue wrong.

**Issue 0.x:** CCyE-200 stays on 0.x until the first complete issue. Do not use `release:major` while the major number is 0. Use `release:minor` for additions until the maintainers release 1.0.0.

## Spelling

Write all text in British English, with -ise endings (*organisation*, *prioritise*). Use *licence* as a noun and *license* as a verb. Names, titles of publications, identifiers and code keep their own spelling.

## Dictionary entries

Each word has its own file in `dictionary/terms/`. Copy `dictionary/_template.md` to start. The file name is the word in lower case, with `-` in place of spaces (for example `access-control.md`).

The validator (`npm run validate`) enforces these rules:

1. **One word, one entry.** A word can occur in one file only.
2. **One word, one meaning.** An approved word has exactly one `meaning`.
3. **One meaning, one word.** Two approved words cannot have the same meaning.
4. **One part of speech.** An approved word is approved as one part of speech only.
5. **Every non-approved word points to an approved alternative** that exists in the dictionary.
6. **Every mapping uses a known relationship:** `equal`, `subset-of`, `superset-of`, `intersects-with` or `not-related`.

## Copyright of source standards

- **ISO/IEC:** give the standard and clause number only. Do not copy ISO/IEC text.
- **NIST:** NIST publications are generally not subject to copyright in the United States. Give the publication and section.
- **NIS2:** give the article and paragraph of Directive (EU) 2022/2555.

## The PDF renderer

The PDF is made by a Node.js port of the core of the Report Exporter plugin for Obsidian (MIT licence, by Maxence Haegman). The port is not in the repository yet. Until it is, the release contains the assembled Markdown file and a PDF preview made with Pandoc.

The files in `spec/` use the frontmatter keys of Report Exporter, so a preview in Obsidian matches the release.
