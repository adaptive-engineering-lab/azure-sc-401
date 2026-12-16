# Authoring Prompt Addendum — Code Review Items

Append this section to the base authoring prompt (`SYSTEM_PROMPT_BASE` in
`tools/author/lib/draft.ts`) when drafting `code-review` items.

> **Status**: Code Review is switched off by default
> (`CODE_REVIEW_ENABLED` in `frontend/src/lib/features.ts`). Turn it on once
> the bank has code-review items. The shipped `CodeReviewLanguage` values are
> `python | sql | kql | json`; to author in another language, add it to
> `CodeReviewLanguage` in `frontend/src/lib/questions/types.ts`, both
> `code-review.schema.json` copies, and the Shiki grammar list in
> `SnippetView.tsx`.

---

## Schema: code-review

```
{
  "id": "<generate a new UUIDv4>",
  "type": "code-review",
  "domain": "<one of the slugs in your Domain union>",
  "topic": "<module / topic string>",
  "difficulty": 1,
  "source": "bank",
  "content": {
    "sub_mode": "find-the-bug | what-does-this-do | fill-the-blank",
    "language": "python | sql | kql | json",
    "snippet": "Multi-line code snippet (JSON-escaped \\n for newlines).",
    "prompt": "What the learner must do — one sentence.",
    "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
    "correct": "A",
    "explanation": "Names the flaw / mechanism + why the distractors are wrong."
  }
}
```

## Sub-modes

- **find-the-bug** — the snippet contains one defect; the learner picks the
  option that describes it.
- **what-does-this-do** — the snippet is correct; the learner picks the option
  that describes its behaviour.
- **fill-the-blank** — the snippet contains the literal token `___BLANK___`
  exactly once; the learner picks the option that fills it.

## Guidelines

1. Keep snippets short and realistic — something a practitioner would actually
   write. 8–20 lines is a good range.
2. Every fact must be verifiable against authoritative documentation for the
   subject. Do not invent behaviour.
3. Distractors should be plausible — common mistakes, not obviously wrong.
4. The `language` field must match the snippet's actual language.
5. Keep the `explanation` focused: name the mechanism or flaw, then say why the
   strongest distractor is wrong.
