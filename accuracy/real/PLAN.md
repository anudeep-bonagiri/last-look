# Test on real briefs: the plan

Written and committed before the first run, December 24, 2026.

**The question.** On real, published instructions, how many left-out things does Last Look catch, and how often does it call something missing that is there?

**The briefs.** Fifteen public pages, opened on December 24, 2026: ten course or contest sheets and five hackathon pages. `briefs.mjs` has the address and the first and last words of the part used. The page text is not copied into this repo. Pages were picked because they opened without a login, ask for things that text can show, and do not ask for more than about 500 words. The Devpost pages could not be used, because they refuse a script.

**The work.** One made-up piece of work for each brief, 200 to 550 words. It was written for this test by the same coding assistant that helped write the app, not by students. In a second copy 39 things are taken out, 1 to 3 for each brief. Eight of them are counts that fall short, such as 3 test runs where 4 are asked.

**Seen before.** The wording sent to Claude was tuned on four other texts: a small lab report, this event's own rules, a readme brief from Colby College and an abstract guide from Loyola Marymount. None of the fifteen briefs has been run through the app before.

**The run.** Each brief goes through the app's own route twice, once with the complete work and once with the gaps: 30 calls. A call that fails on the way is sent again. An answer that came back is never asked for twice, and nothing in the app is changed between the calls.

**What counts as right.** `run.mjs` scores the gaps with no hand work:

- Caught: a row about that ask says missing (not found, or found fewer than asked), and no row about it says found.
- Handed back: the row is a box to tick. This is not a catch.
- Missed: a row says found, the rows disagree, or no row is about it.

**What counts as a false alarm.** Every row called missing in the complete work is given to a reader who gets the brief and the work, but not this plan or the score. The reader says whether the thing is there. If it is there, it is a false alarm. If the made-up work really lacks it, the app was right and it is counted apart. Rows called missing in the second copy that are not one of the 39 gaps are read the same way.

**What gets published.** All of it, whatever it is: `results.json`, the page "How often is it wrong?", and the README.

The older test, ten made-up assignments, is run once more with the new version on the same day, because the app has changed since December 23.
