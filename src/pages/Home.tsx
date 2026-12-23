import { useDb } from '../lib/db';
import { useT, type TKey } from '../i18n';
import { EVENT_END } from '../store/game';
import { CaseCard } from '../components/CaseCard';
import { EventBanner } from '../components/EventBanner';
import { Section } from '../components/Section';

const SECTIONS: [string, TKey][] = [
  ['cs2', 'secCs2'],
  ['quality', 'secQuality'],
  ['crazy', 'secCrazy'],
  ['best', 'secBest'],
];

export function Home() {
  const t = useT();
  const db = useDb((s) => s.db);
  const bonus = Date.now() < EVENT_END;
  return (
    <>
      <EventBanner />
      {SECTIONS.map(([id, key]) => (
        <Section key={id} id={id} title={t(key)}>
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
            {db
              ? db.cases.filter((c) => c.def.section === id).map((c) => <CaseCard key={c.def.id} info={c} showBonus={bonus} />)
              : Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-[250px] rounded-2xl" />)}
          </div>
        </Section>
      ))}
    </>
  );
}
