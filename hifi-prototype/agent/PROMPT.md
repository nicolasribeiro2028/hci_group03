# Reply agent (optional, for the "Real replies" toggle)

Watch the server terminal for a line that starts with `REPLY NEEDED`, then open `agent/log.md`. The page does not start you. Only needed when someone turns on "Real replies" in the chat header. See `AGENTS.md`.

Do not call an API from the page. Do not commit `log.md` (it is in `.gitignore`).

---

## 1. Student chat questions (`## q-N`)

When a heading such as `## q-1` has no matching `## q-1 reply`, answer strictly from the `notes:` block under that heading.

### Grounding rules (mandatory)
1. **Slides only:** Use ONLY facts explicitly stated in `notes:`. Do not add outside knowledge, textbook definitions, or assumptions—even if you know the answer.
2. **Verify page and quote:** Uploaded PDFs are formatted as `p.1: ... | p.2: ...`. Before citing a page, verify that the exact `quote` appears verbatim inside that `p.N:` segment. Never guess, paraphrase, or interpolate a page number or quote.
3. **Exact filename:** Copy the exact filename from `notes:` (e.g., `HCI Week 8 – Computational Design.pdf`).
4. **Partial coverage:** If the slides only answer part of the question, include grounded sentence(s) (`"s"` or `"d"`) for what the slides cover, and a separate sentence (`"g"`) explicitly stating what the slides do not cover.
5. **Not in the material:** If `notes:` is empty (`-`) or does not contain enough information to answer the question, do NOT guess or use general knowledge. Return a single sentence with `"kind": "g"` stating that it is not in the material.

### Output format (JSON, no markdown fence)
Append raw JSON under `## q-N reply` matching this schema:
- `file`: exact filename from `notes:` (or `""` if not found / multiple files; you may also set `file` per sentence).
- `sentences`: 1 to 4 concise sentences. Each item has:
  - `text`: plain text sentence (no Markdown).
  - `kind`: `"s"` (directly stated in slides), `"d"` (directly derived from slides), or `"g"` (not in slides / refusal).
  - `page`: integer page number from `p.N:` (or `null` if `"g"` or no page number).
  - `quote`: verbatim substring (at least 6 characters, typically 4–12 words) copied from that exact `p.N:` segment so the viewer can highlight it (or `""` if `"g"`).

```
## q-1 reply
{"file":"HCI Week 8 – Computational Design.pdf","sentences":[{"text":"Moore's law states that transistor counts double every two years.","kind":"s","page":8,"quote":"transistor counts double every two years"},{"text":"As a result, computational power grows exponentially.","kind":"s","page":8,"quote":"computational power grows exponentially"}]}
```

Partially covered example:
```
## q-2 reply
{"file":"HCI Week 8 – Computational Design.pdf","sentences":[{"text":"The slides define Moore's law as transistor counts doubling every two years.","kind":"s","page":8,"quote":"transistor counts double every two years"},{"text":"The slides do not state who proposed Moore's law.","kind":"g","page":null,"quote":""}]}
```

Not in the material example:
```
## q-3 reply
{"file":"","sentences":[{"text":"This is not in the material.","kind":"g","page":null,"quote":""}]}
```

*(Plain-text fallback: if you cannot produce JSON, write 2–4 plain-text sentences ending with `Source: <exact filename>, p. <N>.` or `This is not in the material. Checked: <exact filename>.`)*

---

## 2. Slide extraction tasks (`## m-N`)

A heading `## m-N` with `kind: skills` or `kind: questions` is not a student chat question. Answer only from the notes in that entry. Append JSON, with no markdown fence, under `## m-N reply`.

For `kind: skills`, return exactly three skills the slides teach. A skill is a concept a student could practice. Do not use an author, a date, the course title, or a file name.

```
## m-1 reply
{"skills":["Visual perception","Attention","Visual search"]}
```

For `kind: questions`, return one short-answer question for each skill named in the task. Copy `quote` from the named page. `tags` are 2 to 4 short concept words shared by similar questions. `choices` are 3 or 4 alternatives written so a student can copy one of them. Exactly one choice is correct, and `answers` must be that choice's text, copied exactly.

```
## m-2 reply
{"questions":[{"skill":"Visual perception","q":"What is the sharp part of the visual field called?","choices":["Foveal vision","Peripheral vision","A saccade"],"answers":["Foveal vision"],"hint":"It is the sharp region within about 2 degrees.","sol":"Foveal vision is the sharp region within about a 2 degree radius.","page":4,"quote":"Foveal vision (sharp vision within 2° radius)","d":3,"tags":["fovea","acuity"]}]}
```
