# Last Look

For students: paste the instructions and your work, and see what they asked for that you left out.

It only points. It never writes, fixes or grades.

Live: https://anudeepb.tech/hackathon/dev-winter

![The first screen. The lamp lights the rule "List at least 3 sources" and the card in the essay reads "Sources: 2. Needs at least 3." The tower reads "13 things asked. 3 missing."](media/first-screen.png)

![Typing the missing line and running a live check](docs/media/live-check.gif)

This file describes only what runs today.

![Chatbot answers that showed the real line: 7 of 58. Last Look: 160 of 160. The chatbot finds a little more, 28 gaps to our 26](docs/media/ours-vs-theirs.png)

## What runs today

- One screen with two boxes: the instructions on the left, your work on the right. Check sends both to Claude twice at the same time: once for the rows, once for a second reader.
- Claude lists each thing the instructions ask for, with one quote from the instructions and one from the work.
- Plain code then checks that each quote is found word for word in the pasted text. Case, spacing, curly quote marks and dash length are ignored. Nothing else is. A row can only show as covered when this check passes.
- When the instructions ask for a number of things ("at least five measurements", "two sources", "three examples"), Claude points at each one, wherever it stands in your work. Code reads the number out of the instructions, looks up every quote and counts them. Four of five shows as "Found 4 of 5", not met yet, with the four quoted.
- Word limits, paragraph limits and a source list under a heading such as "References" are counted in plain code with no model, and the row shows the real count next to the limit.
- When code cannot count, the row says why and becomes a box you tick yourself. "Two examples for each point" is one of those.
- The first missing row is lit at the top. Musts come before shoulds, decided by the wording of the instructions.
- The second reader gets the plain question a student would ask a chatbot: "Did I miss anything?" Each gap it names has to quote the instructions word for word, or it is dropped. When it doubts a row that says found, or one that is handed back, the row becomes "Look again" and shows the line and the doubt side by side. A gap with no row becomes a new row. It never changes a count. If it fails, or is more than 2.5 seconds behind the rows, the page works without it.
- Things text cannot show, like a video, and things only a reader can judge, like "creative", are never marked as covered. They become boxes you tick yourself, next to the line in your work that comes closest. Where a judgement rests on a plain fact, the fact is checked: "solves a problem" becomes "Names the problem it solves".
- A web address can be seen in text, so an ask for a link is checked. Whether it opens is still yours to find out.
- A requirement whose sentence is not in the pasted instructions is set aside and not counted.
- Two samples open with one click. They show saved results of real runs, labelled as saved. To run a sample live, type a line into a not found row and press Check.
- Each pasted text is capped at 20000 characters. On the public link each visitor gets 5 checks in 10 minutes, counted per server copy.

## How often is it wrong?

**On 15 real briefs.** Ten published assignment and contest sheets and five hackathon pages, each with a piece of work written for the test, checked once complete and once with things taken out. [The plan](accuracy/real/PLAN.md) was committed before the first run on December 24, 2026, and the run was done once, on commit `b475347`.

| | |
|---|---|
| Gaps caught | 34 of 39 |
| of those, counts that fall short | 8 of 8 |
| Handed back as a box to tick | 2 |
| Missed | 3 |
| Wrongly called missing in complete work | 3, out of 363 rows |

A fourth thing called missing in complete work really was missing. A separate AI reader decided that, without seeing the plan or the score. Two of 32 answers came back broken and were asked for again. The briefs with their links are in [`accuracy/real/briefs.mjs`](accuracy/real/briefs.mjs), every result is in [`results.json`](accuracy/real/results.json), and the reader's answers are in [`reading.json`](accuracy/real/reading.json). The work was written by the same AI coding assistant that helped write the app, not by students, so real drafts may do worse.

Two things changed after that run and are not in its numbers: a title limit is no longer counted over the whole text, and a broken answer is asked for once more.

**Against just asking a chatbot.** The plain question still finds more gaps than Last Look. All of this ran on December 24, 2026, with the plans committed first.

*First test.* Two chatbots got the 15 briefs above and one plain question: "Here are the instructions and my work. Did I miss anything?" `claude-sonnet-5-6` and `gemini-3.8-flash` each named 38 of the 39 gaps. Last Look had named 34. Neither chatbot made up a quote, but only 23 of their 121 statements came with a real one. ([plan](accuracy/real/CHATBOT_PLAN.md), [every mark](accuracy/real/chatbot.json))

*What changed.* Last Look now asks that question too, next to its own reading, and code checks the answer.

*Second test.* Ten new briefs with 28 gaps, one run, all three with `claude-sonnet-5-6`. ([plan](accuracy/real/RETEST_PLAN.md), [every mark](accuracy/real/retest.json))

| | Last Look before | Last Look now | The plain question |
|---|---|---|---|
| Gaps named, of 28 | 24 | 26 | 28 |
| Wrongly called missing, 8 complete works | 0 | 0 | 0 |
| Wrongly called missing, work with gaps | 0 | 0 | 1 |
| Statements with a real quote | 159 of 159 | 160 of 160 | 7 of 58 |

The last line is true of Last Look by design: a row with no quote is dropped. So a chatbot is still a little better at finding what is missing, and Last Look shows, line by line, what is covered and where. Two complete works were not reached within the limit of calls. The work was written for the test by an AI coding assistant. Two AI readers scored the answers without knowing which was which, though the layout differs, and where they disagreed the answer got the point. One of the two misses was a bug: the code took "what the study cannot establish" for a ban. It was fixed after the run, and the numbers are from before.

**On 10 made-up assignments.** `npm run accuracy` runs each one once with one required thing removed and once complete. On December 24, 2026 it caught 10 of 10 removed things and wrongly called 1 other thing missing in the complete work, the same as on December 23 before the counting was added. The pairs are in `accuracy/pairs.mjs` and every answer is in `accuracy/results.json`.

## Where Claude is used

| File | What it does |
|---|---|
| [`lib/claude.mjs`](lib/claude.mjs#L191-L232) | Both calls: the Claude Messages API, model `claude-sonnet-5-6`, with a JSON schema in `output_config.format`. `askClaude` returns one row per requirement, `askSecond` the gaps of the second reader |
| [`lib/second.mjs`](lib/second.mjs) | Decides what the second reader may change. No model |
| [`lib/quotes.mjs`](lib/quotes.mjs#L44-L54) | `findQuote`, the word for word check on every quote. Lower case, single spaces, straight quote marks and dashes, then `indexOf`. Quotes under 8 characters count only when they are a whole line of the work, such as a heading. [`findEach`](lib/quotes.mjs#L77) does the same for several quotes at once, which never share a word. No model |
| [`lib/counters.mjs`](lib/counters.mjs#L216-L262) | Word, paragraph and source counts, and [`neededIn`](lib/counters.mjs#L269), which reads "at least five" out of a sentence. No model |
| [`lib/rows.mjs`](lib/rows.mjs#L131-L143) | Decides what each row shows. A row is covered only when `findQuote` finds its quote in the work. [`countSeveral`](lib/rows.mjs#L42) counts an ask for a number of things. No model |

[`docs/PROOF.md`](docs/PROOF.md) holds recorded live runs. The last two are from December 24, 2026. One types the line "Primary area: Education & Learning Innovation." into the hackathon sample, and the row came back covered in 3 of 3 runs. The other checks a lab report with 4 of 5 measurements and 1 of 2 sources, and both were called short in 3 of 3 runs. `spike/demo-line.mjs` and `spike/short-counts.mjs` run them again.

## Who made what

One student made this, alone. I built it with an AI coding assistant, Claude Code, from my own idea and my own choices. The code, the made-up sample texts and the drawings were made with the assistant. The app calls a third-party API, the Claude API, twice per check. The fonts, Bricolage Grotesque and Atkinson Hyperlegible, are open fonts made by others.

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
