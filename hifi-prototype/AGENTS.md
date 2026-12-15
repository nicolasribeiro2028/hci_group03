# Hi-fi prototype agent

When this prototype is running locally, you are the reply agent. The page does not call a model. It writes each question to `agent/log.md` and waits.

## Watch the server terminal

Start the app with `node server.js` or `./run.sh` in this folder. Keep that terminal open.

When someone sends a chat message with **Real replies** on, the server prints a block like this:

```
REPLY NEEDED q-3
question: What is the chain rule?
context: Calculus I
log: agent/log.md
```

Treat every new `REPLY NEEDED` line as a question you should answer. Do not wait to be asked again.

## Write the reply

1. Open `agent/log.md` and find the heading for that id, for example `## q-3`.
2. If `## q-3 reply` is already there, do nothing.
3. Otherwise append the reply under the same id following the exact rules and JSON format in `agent/PROMPT.md`:
   - Answer **only** from the `notes:` block in that entry—never add outside knowledge.
   - Uploaded PDFs appear as `p.1:`, `p.2:`, and so on. Cite the exact filename, verify the page number, and copy a verbatim `quote` from that `p.N:` segment so the PDF viewer can jump to and highlight it.
   - If the notes only partially cover the question, ground what is present (`"s"` / `"d"`) and mark what is missing as `"g"`. If not covered at all, return `"This is not in the material."` with `"kind": "g"`.
4. The page polls the log, verifies each quote against the uploaded PDF text, and renders clickable page citations automatically.

```
## q-3 reply
{"file":"HCI Week 8 – Computational Design.pdf","sentences":[{"text":"Moore's law states that transistor counts double every two years.","kind":"s","page":8,"quote":"transistor counts double every two years"}]}
```

Do not call an API from the page. Do not commit `agent/log.md` (it is in `.gitignore`).
