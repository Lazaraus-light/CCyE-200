## Summary

<!-- What does this pull request change, and why? One or two sentences. -->

<!-- Required: the pull request must close an issue. The linked-issue check fails without it. -->
Closes #

## Type of change

- [ ] Dictionary: new word or defined term
- [ ] Dictionary: changed or removed meaning
- [ ] Writing rule: new or changed
- [ ] Concordance: new or changed mapping
- [ ] Structure: sections moved or reorganised
- [ ] Erratum: typo, wording or formatting
- [ ] Example or template (Annex A or B)
- [ ] Tooling, workflows or repository files

## Release label

Add **exactly one** label to this pull request. The validate workflow fails without it.

| Label | Use it for |
|---|---|
| `release:patch` | Typos, wording, formatting, new examples |
| `release:minor` | Alterations and restructures. On 0.x: also additions |
| `release:major` | Major changes and additions. Not permitted on 0.x |
| `release:none` | Repository files only, no change to the standard |

A changed or removed meaning is always `release:major` from Issue 1.0.0.

## Checklist

- [ ] `npm test` and `npm run validate` pass.
- [ ] Each new or changed word has one meaning and one part of speech, and no other word has the same meaning.
- [ ] Mappings give a clause, section or article number. **No ISO/IEC text is copied.**
- [ ] The text is in British English, with -ise endings.
- [ ] I looked at the preview PDF from the validate workflow.

## Effect on documents written to an earlier issue

<!-- Can text that conformed to the previous issue become wrong because of this change? If yes, explain. If no, write "None". -->
