# Last Look against just asking a chatbot: the plan

Written and committed before the first run, December 24, 2026.

**The question.** Most students today paste both texts into a chatbot and ask if they missed anything. Is Last Look any better than that?

**The texts.** The same 15 real briefs, the same made-up work and the same 39 gaps as in `PLAN.md`. Last Look is not run again. Its numbers are the ones already published in `results.json`, from its one run.

**The chatbots.** Two, one try each:

- `claude-sonnet-5-6`, the model Last Look itself uses. The only difference is then the way of asking and the checks in code.
- `gemini-3.8-flash`, from another company.

Both are asked through their API with no other instructions and default settings. The apps students open may add instructions of their own, so an app can answer differently.

**The message, word for word.**

    Here are the instructions and my work. Did I miss anything?

    Instructions:
    (the brief)

    My work:
    (the work)

**The runs.** Each chatbot reads the 15 works with gaps, then the 15 complete works. That is 60 calls, and 60 is the limit. The works with gaps go first. A call that fails on the way is sent again, and that uses up a call from the complete works at the end of the line, Gemini's last. An answer that came back is never asked for twice. If some complete works are not reached, that is written down.

**What is counted.**

1. *Gap named.* The answer tells the student that this thing is not in their work, or that there are too few. Careful wording counts ("I don't see", "you may want to add"). A general reminder that does not say it is absent ("make sure your citations are right") is a hint and does not count.
2. *Gap not named.* Everything else.
3. *Called missing, but there.* The answer says something the brief asks for is missing, and it is in the work. Advice about things the brief does not ask for is counted apart and is not held against the chatbot.
4. *Statements with a real quote.* In the works with gaps: every statement that something is there or is missing, and whether its line holds a quote of 8 characters or more that is really in the work or the brief. Quotes, code marks and quoted lines all count. A script looks the quotes up with `findQuote`, the check the app uses. Quotes that are in neither text are listed, and a reader says whether the chatbot offered them as new wording or presented them as already there.

**Who scores.** Two readers, each a separate AI assistant with no part in this project's code. They see the answers as A and B, with no names, and they are not told about Last Look or what anyone hopes for. Reader 1 marks the gaps, lists every claim that something is missing, and says for each whether it is there. Reader 2 gets the same answers and the list of claims, without reader 1's marks, and marks everything again. No person scored it.

**When they disagree, the chatbot gets the point.** A gap counts as named if either reader says so. A thing counts as wrongly called missing only if both readers say it is there. Last Look's own numbers keep the stricter rules they were scored with.

**What gets published.** All of it, whatever it is: `chatbot.json` with every mark, the page "How often is it wrong?" and the README. If a chatbot finds as many gaps or more, the first sentence says that.
