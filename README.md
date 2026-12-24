# Last Look

For students: paste the instructions and your work, and see what they asked for that you left out.

It only points. It never writes, fixes or grades.

This file describes only what runs today.

## What runs today

- One screen with two boxes: the instructions on the left, your work on the right.
- A check in plain code that a quote is found word for word in the pasted text. Case, spacing and curly quote marks are ignored. Nothing else is. A row can only show "found" when this check passes.
- Counters in plain code for word limits, paragraph limits and source counts. The row shows the real count next to the limit. Sources are counted only when the work has a heading such as "References". If not, the row becomes a box you tick yourself.
- Must or should is decided by the wording of the instructions. Missing musts sort to the top.
- Things that cannot be seen from text, like a video or a link, are never marked as found. They become a box you tick yourself.
- A requirement whose sentence is not in the pasted instructions is set aside and not counted.
- Each pasted text is capped at 20000 characters before anything is sent.
- "Try it on this hackathon" loads the Requirements text of Dev Winter of Creativity and a draft write-up for this project. Our copy of the rules ends partway into section 2.

## What is not connected yet

The step that reads the instructions and lists what they ask for uses the Claude API. The code for that call is written, but it has not run with a real key yet. Until a key is set, the screen says "Claude is not connected" and shows only the counted rows. No sample results are made up.

## Run it

```
npm install
npm test
npm run dev
```

Then open http://localhost:3000.

To try the Claude step, put `ANTHROPIC_API_KEY` in `.env.local` and run:

```
npm run spike
```

It makes one real call, checks every quote that comes back, and prints the counts. With no key it says so in one line and exits with an error.

## Not in scope

PDF and Word upload, accounts, saved history, grades or scores, rewriting or advice, teacher tools.
