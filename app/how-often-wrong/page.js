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
        <Link href="/">Back to the board</Link>
      </header>
      <section className="tally">
        <h1 className="chalk">It caught {res.caught} of {res.pairs} things we took out</h1>
        <p>We made up {res.pairs} assignments with complete work, then removed one required thing from each. Each pair was read once, on {day}.</p>
        <p>With nothing removed, it found that same thing {res.foundWhenThere} of {res.pairs} times{alarms.length ? `, and wrongly called ${alarms.length} other ${alarms.length === 1 ? 'thing' : 'things'} missing.` : ', and called nothing else missing.'}</p>
        <p className="soft">This is a small test on short, made-up texts. Real briefs are longer and messier, so read your own rows.</p>
      </section>
      <section className="board">
        <h2>What was taken out</h2>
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
      </section>
      <div className="tray" aria-hidden="true" />
    </main>
  );
}
