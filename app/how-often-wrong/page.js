import Link from 'next/link';
import res from '../../accuracy/results.json';
import real from '../../accuracy/real/results.json';
import chat from '../../accuracy/real/chatbot.json';
import again from '../../accuracy/real/retest.json';

export const metadata = { title: 'How often is it wrong? Last Look' };

const SAID = { missing: 'Caught', found: 'Missed. It said found', 'handed back': 'Handed back as a box to tick', split: 'Missed. Its rows disagree', 'not listed': 'Missed. It was not listed' };
const REPO = 'https://github.com/anudeep-bonagiri/last-look/blob/master/accuracy/real';
const [claude] = chat.chatbots;
const falseOnes = real.results.flatMap((r) => r.complete.missing.filter((m) => m.really === 'there').map((m) => ({ ...m, name: r.name })));
const day = new Date(res.at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' });

export default function Wrong() {
  const alarms = res.results.flatMap((r) => r.complete.otherMissing.map((q) => ({ name: r.name, q })));
  return (
    <main className="wrong">
      <header className="bar">
        <Link className="name" href="/">Last Look</Link>
        <Link href="/">Back to the light</Link>
      </header>
      <section className="tally">
        <h1>It caught {res.caught} of {res.pairs} things I took out</h1>
        <p>{alarms.length ? `It also wrongly called ${alarms.length} other ${alarms.length === 1 ? 'thing' : 'things'} missing in the complete work.` : 'With nothing removed it called nothing else missing.'}</p>
        <p className="soft">A small test on short, made-up texts.</p>
        <details>
          <summary>How I tested it</summary>
          <p>I made up {res.pairs} assignments with complete work, then removed one required thing from each. Each pair was read once, on {day}. With nothing removed, it found that same thing {res.foundWhenThere} of {res.pairs} times. Real briefs are longer and messier, so read your own rows.</p>
        </details>
      </section>
      <details>
        <summary>See all {res.pairs}</summary>
        <ul className="cases">
          {res.results.map((r) => (
            <li key={r.name}>
              <b>{r.name}: {r.what}</b>
              <q>{r.ask}</q>
              <span>{r.removed.says === 'not found' ? 'Caught' : `Missed. It said: ${r.removed.says}${r.removed.quote ? `, “${r.removed.quote}”` : ''}`}</span>
            </li>
          ))}
        </ul>
        {alarms.length > 0 && <>
          <h2>False alarms</h2>
          <ul className="cases">
            {alarms.map((a) => <li key={a.name + a.q}><b>{a.name}</b><q>{a.q}</q><span>Called missing in complete work</span></li>)}
          </ul>
        </>}
      </details>
      <section className="tally">
        <h2>On {real.briefs} real briefs it caught {real.caught} of {real.gaps}</h2>
        <p>It also wrongly called {real.falseMissing} things missing in the complete work.</p>
        <p className="soft">Published assignment sheets and hackathon rules.</p>
        <details>
          <summary>How I tested it</summary>
          <p>Of the {real.gaps} gaps it caught {real.caught}, handed {real.handedBack} back as boxes to tick and missed {real.missed}. {real.short} of them were counts that fall short, like 3 test runs where 4 are asked, and it caught {real.shortCaught === real.short ? `all ${real.short}` : `${real.shortCaught} of those`}. The false alarms are {real.falseMissing} out of {real.rowsInComplete} rows.</p>
          <p>I took {real.briefs} public pages, had a complete piece of work written for each by an AI assistant, not by students, and took {real.gaps} things out. The app read each brief twice, once with the complete work and once with the gaps. <a href={`${REPO}/PLAN.md`}>The plan</a> was saved before the first run, and the run was done once. A separate AI reader, who did not see the score, decided which things called missing were really there. After the run I fixed one of the false alarms, a title limit counted over the whole text. The numbers here are from before that fix.</p>
        </details>
      </section>
      <details>
        <summary>See all {real.gaps}</summary>
        <ul className="cases">
          {real.results.map((r) => (
            <li key={r.id}>
              <b>{r.name}, <a href={r.url}>{r.who}</a></b>
              {r.gaps.map((g) => <p className={g.say === 'missing' ? 'said' : 'said not'} key={g.what}>{g.what}: <span>{SAID[g.say]}{g.count && / of /.test(g.count) ? `, found ${g.count}` : ''}</span></p>)}
            </li>
          ))}
        </ul>
        <h2>False alarms</h2>
        <ul className="cases">
          {falseOnes.map((m) => <li key={m.name + m.requirement}><b>{m.name}</b><q>{m.ask}</q><span>Called missing in complete work</span></li>)}
        </ul>
      </details>
      <section className="tally">
        <h2>Just asking a chatbot found more: {again.plain.gapsNamed} of {again.gaps}</h2>
        <p>Last Look found {again.new.gapsNamed}, up from {again.live.gapsNamed} before it asked that question too. But only {again.plain.withRealQuote} of the chatbot&apos;s {again.plain.statements} statements came with a real quote. Here every row does.</p>
        <details>
          <summary>How I tested it</summary>
          <p>First I gave Claude and Gemini the {chat.gaps} gaps above and asked, &quot;Did I miss anything?&quot; Each named {claude.gapsNamed}, and Last Look {chat.lastLook.gapsNamed}. So now a second reader asks that question inside Last Look, and code checks its answer.</p>
          <p>Then I took {again.briefs} new briefs with {again.gaps} gaps and ran the old version, the new version and the plain question, once each, all with the same model. On {again.completeWorksRead} complete works none of them wrongly called anything missing.</p>
          <p><a href={`${REPO}/RETEST_PLAN.md`}>The plan</a> was saved first. Two AI readers scored it, and where they disagreed the answer got the point. In Last Look a row with no quote is dropped, so its proof is there by design. One of its {again.gaps - again.new.gapsNamed} misses was a bug in the code. I fixed it after this run, and the numbers are from before.</p>
        </details>
        <p><Link className="go" href="/">Back to the light</Link></p>
      </section>
    </main>
  );
}
