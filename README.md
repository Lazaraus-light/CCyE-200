# CCyE-200 — Controlled Cybersecurity English

CCyE-200 is a controlled language for cybersecurity writing. It gives writing rules and a dictionary in which **one word has one meaning**. Each defined term is mapped to ISO/IEC 27000, NIST and the NIS2 Directive.

CCyE-200 is inspired by ASD-STE100 Simplified Technical English. It is not affiliated with ASD, and it does not replace ASD-STE100.

> **Status:** Issue 0.x is a draft. Issue 1.0.0 will be the first complete issue.

## What the standard covers

CCyE-200 applies to these document types:

| Document type | Kind of writing (Part 1) |
|---|---|
| Runbooks | Procedural |
| Descriptions | Descriptive |
| Documentation | Descriptive |
| Policies and requirements | Requirement |
| International and cross-national reports | Reporting |
| Advisories and notifications | Reporting |
| Risk assessments | Reporting, requirement |
| Audit and penetration test findings | Reporting |
| End-user security guidance | Procedural, descriptive |

A document can contain more than one kind of writing. Each part of the document follows the rules for its kind of writing.

## Repository layout

```
spec/                 The standard, as Markdown, in document order
dictionary/terms/     One file per word. The frontmatter holds the data.
dictionary/_template.md
templates/            Report template for the PDF renderer
tools/                Build script and dictionary validator
tests/                Tests for the tools
.github/workflows/    validate.yml (every pull request), release.yml (every merge)
```

## Build locally

You need Node.js 22 or later.

```sh
npm test            # run the tool tests
npm run validate    # check the dictionary
npm run build       # write dist/CCyE-200.md
```

The PDF renderer is not in the repository yet. Until it is, `tools/preview-pdf.sh` makes an interim PDF with Pandoc and XeLaTeX:

```sh
sh tools/preview-pdf.sh dist/CCyE-200.md dist/CCyE-200.pdf 0.0.0-dev "$(date -u +%F)"
```

## First-time setup on GitHub

1. Create all labels (release labels, issue types and triage). The script is safe to run again:

   ```sh
   sh tools/setup-labels.sh
   ```

2. Under **Settings → Actions → General → Workflow permissions**, allow read and write permissions, so that the release workflow can publish releases.
3. Publish the first issue: under **Actions → Release → Run workflow**, choose `minor`. The workflow publishes **CCyE-200, Issue 0.1.0**. After that, every release comes from a merged pull request with a release label.
4. Under **Settings → Code security**, turn on **Private vulnerability reporting** (see [SECURITY.md](SECURITY.md)).
5. Under **Settings → Rules → Rulesets**, protect `main`: require a pull request and the **validate** status check before merging. Then a release can only come from a reviewed pull request.

## Versions and releases

Each release is called **"CCyE-200, Issue x.y.z"**. The number 200 does not change. The issue number follows the rules in [CONTRIBUTING.md](CONTRIBUTING.md#versioning).

## Licence

- The text of the standard (`spec/`, `dictionary/`, `templates/`) is licensed under [CC BY 4.0](LICENSE.md).
- The tools (`tools/`, `tests/`, `.github/`) are licensed under the [MIT licence](LICENSE-CODE).

ISO/IEC standards are copyrighted. CCyE-200 refers to their clause numbers and does not copy their text.
