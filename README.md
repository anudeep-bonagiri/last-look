# Last Look

For students: paste the instructions and your work, and see what they asked for that you left out.

It only points. It never writes, fixes or grades.

Live: https://anudeepb.tech/hackathon/dev-winter

![The first screen. The lamp lights the rule "List at least 3 sources" and the card in the essay reads "Sources: 2. Needs at least 3." The tower reads "13 things asked. 3 missing."](media/first-screen.png)

![Typing the missing line and running a live check](docs/media/live-check.gif)

This file describes only what runs today.

## What runs today

- One screen with two boxes: the instructions on the left, your work on the right. Check sends both to Claude once.
- Claude lists each thing the instructions ask for, with one quote from the instructions and one from the work.
- Plain code then checks that each quote is found word for word in the pasted text. Case, spacing, curly quote marks and dash length are ignored. Nothing else is. A row can only show as covered when this check passes.
- Word limits, paragraph limits and source counts are counted in plain code, and the row shows the real count next to the limit. Sources are counted only when the work has a heading such as "References". If not, the row becomes a box you tick yourself.
- The first missing row is lit at the top. Musts come before shoulds, decided by the wording of the instructions.
- Things text cannot show, like a video, and things only a reader can judge, like "creative", are never marked as covered. They become boxes you tick yourself.
- A requirement whose sentence is not in the pasted instructions is set aside and not counted.
- Two samples open with one click. They show saved results of real runs, labelled as saved. To run a sample live, type a line into a not found row and press Check.
- Each pasted text is capped at 20000 characters. On the public link each visitor gets 5 checks in 10 minutes, counted per server copy.

## How often is it wrong?

`npm run accuracy` runs 10 made-up assignments, each once with one required thing removed and once complete. On December 23, 2026 it caught 10 of 10 removed things and wrongly called 1 other thing missing in the complete work. The pairs are in `accuracy/pairs.mjs` and every answer is in `accuracy/results.json`. It is a small test on short texts, and the app shows it on its own page.

## Where Claude is used

| File | What it does |
|---|---|
| [`lib/claude.mjs`](lib/claude.mjs#L67-L80) | The one call: the Claude Messages API, model `claude-sonnet-5-6`, with a JSON schema in `output_config.format`. One row per requirement |
| [`lib/quotes.mjs`](lib/quotes.mjs#L44-L54) | `findQuote`, the word for word check on every quote. Lower case, single spaces, straight quote marks and dashes, then `indexOf`. Quotes under 8 characters never count. No model |
| [`lib/counters.mjs`](lib/counters.mjs#L124-L153) | Word, paragraph and source counts. No model |
| [`lib/rows.mjs`](lib/rows.mjs#L65-L67) | Decides what each row shows. A row is covered only when `findQuote` finds its quote in the work. No model |

[`docs/PROOF.md`](docs/PROOF.md) holds recorded live runs. The last one types the line "Primary area: Education & Learning Innovation." into the hackathon sample three times. The row came back covered in 3 of 3 runs on December 24, 2026. `node --env-file=.env.local spike/demo-line.mjs` runs it again.

## Who made what

One student made this, alone. I built it with an AI coding assistant, Claude Code, from my own idea and my own choices. The code, the made-up sample texts and the drawings were made with the assistant. The app calls a third-party API, the Claude API, once per check. The fonts, Bricolage Grotesque and Atkinson Hyperlegible, are open fonts made by others.

## Run it

```
npm install
npm test
npm run dev
```

Then open http://localhost:3000. The samples work with no key. To check your own texts, put `ANTHROPIC_API_KEY` in `.env.local`. With no key the screen says "Claude is not connected" and shows only the counted rows.

`npm run spike` makes one real call and prints every quote check.

## Not in scope

PDF and Word upload, accounts, saved history, grades or scores, rewriting or advice, teacher tools.
