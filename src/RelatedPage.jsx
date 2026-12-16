import { useMemo, useState } from 'react';
import { tree, famLabel } from './familytree.js';
import { findRelations } from './relations.js';
import './Related.css';

function PersonField({ label, value, onChange }) {
  const [q, setQ] = useState('');
  const p = value && tree.people.get(value);
  const needle = q.trim().toLowerCase();
  const hits = needle
    ? [...tree.people.values()].filter(x => x.name.toLowerCase().includes(needle)).slice(0, 8)
    : [];
  return (
    <div className="ft-field">
      <span>{label}</span>
      {p ? (
        <div className="ft-picked">{p.name} <small>{famLabel(p.families[0])}</small>
          <button type="button" aria-label={`Clear ${label}`} onClick={() => onChange(null)}>×</button></div>
      ) : (
        <div className="ft-search">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search for a name…" />
          {hits.length > 0 && (
            <ul>{hits.map(x => (
              <li key={x.id}><button type="button" onClick={() => { onChange(x.id); setQ(''); }}>
                {x.name} <small>{famLabel(x.families[0])}</small></button></li>
            ))}</ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function RelatedPage() {
  const [aId, setAId] = useState(null);
  const [bId, setBId] = useState(null);
  const a = aId ? tree.people.get(aId) : null;
  const b = bId ? tree.people.get(bId) : null;
  const result = useMemo(() => (a && b ? findRelations(a, b) : null), [a, b]);

  return (
    <div className="ft-related">
      <h2>How are we related?</h2>
      <p className="ft-hint">Pick two people to see how they’re connected through bigs and littles.</p>
      <PersonField label="First person" value={aId} onChange={setAId} />
      <PersonField label="Second person" value={bId} onChange={setBId} />
      {a && b && <button type="button" className="ft-swap" onClick={() => { setAId(bId); setBId(aId); }}>⇅ Swap</button>}

      {result && (
        <div className="ft-result" aria-live="polite">
          {result.same && <p className="ft-rel">That’s the same person!</p>}
          {!result.same && result.relations.length === 0 && (
            <p className="ft-rel">{a.name} and {b.name} are not in each other's direct lineage.</p>
          )}
          {result.relations.map(r => (
            <div key={r.label} className="ft-relbox">
              <p className="ft-rel">{b.name} is {a.name}’s <b>{r.label}</b>.</p>
              <p className="ft-hint">{a.name} is {b.name}’s {r.inverse}.{r.via ? ` Through ${r.via.name}.` : ''}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}