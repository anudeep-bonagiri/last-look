# Does a second reader help? The plan

Written and committed before the first run, December 24, 2026.

**Why.** Asked the plain question a student would ask, two chatbots named 38 of 39 gaps and Last Look named 34 (`chatbot.json`). So Last Look now asks that question too, next to its own reading, and checks the answer: a gap counts only when its quote is really in the instructions. This test asks if that helps.

**New texts.** Ten more public pages, opened on December 24, 2026: eight course sheets and two hackathon pages. No version of the app has read them. `briefs2.mjs` has the addresses. Each has a made-up piece of work, 200 to 400 words, written for this test by the coding assistant that helps write the app. In a second copy 28 things are taken out, 2 or 3 for each brief, and three of those are counts that fall short. The first fifteen briefs were used to tune the second reader and are not used here.

**Three ways to check, all with `claude-sonnet-5-6`.**

1. *Live:* the version on the public page now, commit `738eeb7`.
2. *New:* the version in this commit, with the second reader.
3. *Plain:* only the message "Here are the instructions and my work. Did I miss anything?" and the two texts, as in `CHATBOT_PLAN.md`.

Live and new share one answer from Claude for the rows, because that request did not change. So the only difference between them is code and the second reader. The second reader's answer is left out when it comes more than 2.5 seconds after the rows, as in the app.

**The run.** Three calls for each text, one try each. The ten works with gaps go first, then the complete works, one brief at a time. The limit is 55 calls. An answer in a broken format is asked for once more, as in the app, and that counts. When fewer than four calls are left, the run stops, and complete works that were not reached are left out for all three.

**Scoring.** The answers of all three are written out as plain text and called P, Q and R, in an order that changes from brief to brief. Two AI readers mark them with the rules of `CHATBOT_PLAN.md`, the same rules for all three:

- A gap is named when the answer tells the student that it is not there, or that there are too few. "Look again" counts, because it says so. A box to tick does not.
- A claim is wrong when the thing is there. "Look again" counts here too.
- Reader 2 does not see reader 1's marks. When they disagree, the answer gets the point, whichever of the three it is.
- Statements with a real quote: every statement that something is there or missing, and whether its line holds a quote that a script finds in the work or in the brief. In Last Look every row has one by design.

**What gets published.** All of it. The picture "asking a chatbot against Last Look" is made only if the new version names at least as many gaps as the plain question and every one of its statements has a real quote. If not, there is no picture.
