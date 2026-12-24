import Link from 'next/link';
import res from '../../accuracy/results.json';

export const metadata = { title: 'How often is it wrong? Last Look' };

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
        <p><Link className="go" href="/">Back to the light</Link></p>
      </details>
    </main>
  );
}
