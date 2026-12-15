# Reply agent (optional, for the "Real replies" toggle)

Watch the server terminal for a line that starts with `REPLY NEEDED`, then open `agent/log.md`. The page does not start you. Only needed when someone turns on "Real replies" in the chat header. See `AGENTS.md`.

When a heading such as `## q-1` has no matching `## q-1 reply`, answer only from the notes in that entry. A built-in lecture is its slide text. An uploaded PDF is `p.1:`, `p.2:`, and so on. Name the file you used. If the notes do not cover the question, say it is not in the material. Append the reply under the same id:

```
## q-1 reply
The chain rule is for a function inside another function. From Calculus I – Lecture 3: Derivatives.pdf.
```

Do not call an API from the page. Do not commit `log.md` (it is in `.gitignore`).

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
