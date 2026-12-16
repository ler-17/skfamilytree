import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { tree, families, famLabel, swatchColors } from './familytree.js';
import { computeLayout, NODE_W, NODE_H } from './treeLayout.js';
import './FamilyTreeApp.css';
import useWeather from './useWeather.js';
import useTreeData from './useTreeData.js';
import AdminPage from './AdminPage.jsx';
import useAdmin from './useAdmin.js';
import ErrorPage from './ErrorPage.jsx';
import RelatedPage from './RelatedPage.jsx';
import { EditorProvider } from './EditorProvider.jsx';
import { useEditor } from './editorContext.js';
import { PersonActions, MarriageActions, FamActions } from './EditActions.jsx';

const everyone = () => [...tree.people.values()];
const searchPeople = (q) => {
  q = q.trim().toLowerCase();
  return q ? everyone().filter(p => p.name.toLowerCase().includes(q)).slice(0, 8) : [];
};
const textColor = (p) => {
  const cs = swatchColors(p);
  const lum = cs.reduce((s, h) => {
    const n = parseInt(h.slice(1), 16);
    return s + (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }, 0) / (cs.length || 1);
  return lum < 0.5 ? '#fff' : '#1b1b1b';
};
function useMediaQuery(q) {
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const f = () => setM(mq.matches);
    mq.addEventListener('change', f);
    f();
    return () => mq.removeEventListener('change', f);
  }, [q]);
  return m;
}

function SearchBox({ onPick }) {
  const [q, setQ] = useState('');
  const res = searchPeople(q);
  return (
    <div className="ft-search">
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search for a person…" />
      {res.length > 0 && (
        <ul>
          {res.map(p => (
            <li key={p.id}>
              <button onClick={() => { onPick(p); setQ(''); }}>
                {p.name} <small>{famLabel(p.families[0])}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const famColor = (f) => families[f].color || families[families[f].blendOf?.[0]]?.color;

// search box for fams: shows every fam when tapped, narrows as you type
function FamPicker({ ids, counts, fam, onPick }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const needle = q.trim().toLowerCase();
  const res = ids.filter(f => !needle || famLabel(f).toLowerCase().includes(needle) || f.toLowerCase().includes(needle));
  return (
    <div className="ft-famrow">
      <div className="ft-search">
        <i className="ft-famdot" style={{ background: famColor(fam) }} />
        <input value={q} aria-label="Search fams" placeholder={`Fam: ${famLabel(fam)}`}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)} />
        {open && res.length > 0 && (
          <ul>
            {res.map(f => (
              <li key={f}>
                <button onClick={() => { onPick(f); setQ(''); setOpen(false); }}>
                  <i className="ft-famdot" style={{ background: famColor(f) }} />
                  {famLabel(f)} <small>{counts[f] || 0}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ───────────── full-screen pan/zoom view ───────────── */
const TOOLBAR_H = 64;   // room for the floating search bar
function FullView({ version }) {
  const ed = useEditor();
  const editing = ed.editing;
  const L = useMemo(() => computeLayout(window.innerWidth / Math.max(1, window.innerHeight - 60)), [version]);
  const box = useRef(null);
  const pts = useRef(new Map());
  const drag = useRef({ moved: 0, target: null, pinch: 0 });
  const [v, setV] = useState({ x: 0, y: 0, k: 0.1 });
  const [selId, setSelId] = useState(null);          // ids, so the selection survives a data reload
  const [selM, setSelM] = useState(null);
  const sel = (selId && tree.people.get(selId)) || null;
  const selMarriage = (selM && tree.marriageList.find(m => m.id === selM)) || null;
  const didFit = useRef(false);
  const fitted = useRef(true);      // true until the person pans, zooms or jumps somewhere
  const lastSize = useRef(null);

  const fit = useCallback(() => {
    fitted.current = true;
    const r = box.current.getBoundingClientRect();
    const k = Math.min(r.width / (L.width + 80), (r.height - TOOLBAR_H) / (L.height + 80));
    setV({
      k,
      x: (r.width - L.width * k) / 2,
      y: TOOLBAR_H + (r.height - TOOLBAR_H - L.height * k) / 2,
    });
  }, [L]);
  useEffect(() => { if (!didFit.current) { didFit.current = true; fit(); } }, [fit]);   // fit once, never on later edits

  // keep the tree centered when the window is resized
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const last = lastSize.current;
      lastSize.current = { width, height };
      if (!last) return;                       // first call just records the starting size
      if (fitted.current) fit();
      else setV(o => ({ ...o, x: o.x + (width - last.width) / 2, y: o.y + (height - last.height) / 2 }));
    });
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [fit]);

  const zoomAt = useCallback((cx, cy, f) => {
    fitted.current = false;
    setV(o => {
      const k = Math.min(3, Math.max(0.03, o.k * f));
      const s = k / o.k;
      return { k, x: cx - (cx - o.x) * s, y: cy - (cy - o.y) * s };
    });
  }, []);
  const zoomCenter = (f) => { const r = box.current.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, f); };

  useEffect(() => {          // wheel needs a non-passive listener
    const el = box.current;
    const onWheel = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0015));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const down = (e) => {
    box.current.setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.current.size === 1) drag.current = { moved: 0, target: e.target, pinch: 0 };
  };
  const move = (e) => {
    const m = pts.current, prev = m.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    m.set(e.pointerId, cur);
    if (m.size === 1) {
      drag.current.moved += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y);
      if (drag.current.moved >= 6) fitted.current = false;
      setV(o => ({ ...o, x: o.x + cur.x - prev.x, y: o.y + cur.y - prev.y }));
    } else if (m.size === 2) {   // pinch
      const [a, b] = [...m.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = box.current.getBoundingClientRect();
      if (drag.current.pinch) zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, d / drag.current.pinch);
      drag.current.pinch = d;
      drag.current.moved = 99;
    }
  };
  const up = (e) => {
    const tap = pts.current.size === 1 && drag.current.moved < 6;
    pts.current.delete(e.pointerId);
    drag.current.pinch = 0;
    if (tap) {
      const t = drag.current.target;
      const el = t && t.closest && t.closest('[data-id],[data-mid]');
      setSelId(el && el.dataset.id ? el.dataset.id : null);
      setSelM(editing && el && el.dataset.mid ? el.dataset.mid : null);
    }
  };

  const focus = (p) => {
    fitted.current = false;
    const c = L.pos.get(p), r = box.current.getBoundingClientRect();
    setSelId(p.id);
    setSelM(null);
    setV(o => {
      const k = Math.max(o.k, 0.9);
      return { k, x: r.width / 2 - c.x * k, y: r.height / 2 - (c.y + NODE_H / 2) * k };
    });
  };

  // highlight: ancestors, descendants, and spouses of the selected person
  const hi = useMemo(() => {
    if (!sel) return null;
    const s = new Set([sel]);
    const up = (p) => p.parents.forEach(x => { if (!s.has(x)) { s.add(x); up(x); } });
    const dn = (p) => p.children.forEach(x => { if (!s.has(x)) { s.add(x); dn(x); } });
    up(sel); dn(sel);
    sel.marriages.forEach(m => m.partners.forEach(x => s.add(x)));
    return s;
  }, [sel]);

  const showText = v.k >= 0.3;
  const chip = (p) => <button key={p.id} className="ft-chip" onClick={() => focus(p)}>{p.name}</button>;

  return (
    <div className="ft-full">
      <div className="ft-bar">
        <SearchBox onPick={focus} />
        <button onClick={() => zoomCenter(1.4)} aria-label="Zoom in">＋</button>
        <button onClick={() => zoomCenter(1 / 1.4)} aria-label="Zoom out">－</button>
        <button onClick={() => { setSelId(null); setSelM(null); fit(); }}>Fit all</button>
        {editing && (
          <>
            <button onClick={() => ed.open('little')}>Add Little</button>
            <button onClick={() => ed.open('person')}>Add Person</button>
            <button onClick={() => ed.open('fam')}>Add Fam</button>
            <button onClick={() => ed.open('editFam')}>Edit Fam</button>
          </>
        )}
      </div>
      <div ref={box} className="ft-canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <svg width="100%" height="100%">
          <g transform={`translate(${v.x},${v.y}) scale(${v.k})`}>
            {L.edges.map(e => (
              <path key={e.p.id} d={e.d} className="ft-edge" vectorEffect="non-scaling-stroke"
                opacity={hi && !(hi.has(e.p) && e.p.parents.some(x => hi.has(x))) ? 0.1 : 1} />
            ))}
            {L.hearts.map((h, i) => (
              <g key={i} data-mid={h.m.id} opacity={hi && !h.m.partners.every(x => hi.has(x)) ? 0.15 : 1}
                style={editing ? { cursor: 'pointer' } : undefined}>
                <path d={h.d} className="ft-marry" vectorEffect="non-scaling-stroke" />
                {editing && <circle cx={h.x} cy={h.y} r="16" fill="transparent" />}
                <text x={h.x} y={h.y + 6} textAnchor="middle" className="ft-heart"
                  style={selM === h.m.id ? { fontSize: 28 } : undefined}>♥</text>
              </g>
            ))}
            {L.nodes.map(({ p, x, y }) => {
              const cs = swatchColors(p), w = NODE_W / cs.length;
              return (
                <g key={p.id} data-id={p.id} transform={`translate(${x - NODE_W / 2},${y})`}
                  opacity={hi && !hi.has(p) ? 0.15 : 1} style={{ cursor: 'pointer' }}>
                  {cs.map((c, i) => <rect key={c} x={i * w} width={w + 0.5} height={NODE_H} fill={c} />)}
                  {p === sel && <rect width={NODE_W} height={NODE_H} fill="none" style={{ stroke: 'var(--fg)' }} strokeWidth="3" />}
                  {showText && (
                    <text x={NODE_W / 2} y={NODE_H / 2 + 4} textAnchor="middle" fill={textColor(p)}
                      fontSize={p.name.length > 15 ? 9.5 : 11.5} fontWeight="600">{p.name}</text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      {sel && (
        <div className="ft-card">
          <button className="ft-x" onClick={() => setSelId(null)} aria-label="Close">×</button>
          <b>{sel.name}</b>
          <div>{sel.families.map(f => (editing
            ? <button key={f} className="ft-chip" onClick={() => ed.open('editFam', { famId: f })}>{famLabel(f)} ✎</button>
            : <span key={f}>{famLabel(f)} · </span>))}</div>
          {sel.parents.length > 0 && <div>Parents: {sel.parents.map(chip)}</div>}
          {sel.marriages.length > 0 && <div>♥ {sel.marriages.map(m => chip(m.partners.find(x => x !== sel)))}</div>}
          <div>{sel.children.length} {sel.children.length === 1 ? 'child' : 'children'}</div>
          {editing && <PersonActions person={sel} />}
        </div>
      )}
      {!sel && selMarriage && (
        <div className="ft-card">
          <button className="ft-x" onClick={() => setSelM(null)} aria-label="Close">×</button>
          <b>♥ {selMarriage.label}</b>
          <div>{selMarriage.children.length} {selMarriage.children.length === 1 ? 'child' : 'children'}</div>
          <MarriageActions marriage={selMarriage} />
        </div>
      )}
    </div>
  );
}

/* ───────────── mobile: one fam at a time ───────────── */
function MobileView({ version }) {
  const ed = useEditor();
  const editing = ed.editing;
  const counts = useMemo(() => {
    const c = {};
    everyone().forEach(p => p.families.forEach(f => { c[f] = (c[f] || 0) + 1; }));
    return c;
  }, [version]);
  const ids = Object.keys(families).filter(f => editing || counts[f]);
  const [famState, setFam] = useState('la');
  const fam = ids.includes(famState) ? famState : ids[0];   // falls back if a fam was deleted
  const [over, setOver] = useState({});      // person id -> forced open/closed
  const [focus, setFocus] = useState(null);
  const treeRef = useRef(null);

  // outline = members of this fam, each hung under one member parent
  const outline = useMemo(() => {
    const mem = everyone().filter(p => p.families.includes(fam));
    const set = new Set(mem);
    const host = (p) => p.parents.find(x => set.has(x)) || null;
    const kids = new Map(mem.map(p => [p, []]));
    const roots = [];
    mem.forEach(p => { const h = host(p); if (h) kids.get(h).push(p); else roots.push(p); });
    return { set, kids, roots, host };
  }, [fam, version]);

  const goTo = (p) => { setFam(p.families.includes(fam) ? fam : p.families[0]); setFocus(p.id); };

  useEffect(() => {
    if (!focus) return;
    const open = {};
    for (let h = outline.host(tree.people.get(focus)); h; h = outline.host(h)) open[h.id] = true;
    setOver(s => ({ ...s, ...open }));
    const t = setTimeout(() => {
      const el = document.getElementById('row-' + focus);
      if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 50);
    return () => clearTimeout(t);
  }, [fam, focus, outline]);

  useEffect(() => {          // picking a fam starts the list back at the top
    if (!focus && treeRef.current) treeRef.current.scrollTop = 0;
  }, [fam, focus]);

  const renderRow = (p, depth) => {
    const ks = outline.kids.get(p) || [];
    const open = over[p.id] ?? depth < 2;
    const others = p.children.filter(c => !outline.set.has(c) || outline.host(c) !== p);
    return (
      <li key={p.id}>
        <div id={'row-' + p.id} className={'ft-row' + (focus === p.id ? ' hit' : '')}>
          <button className="ft-tog" disabled={!ks.length} aria-label={open ? 'Collapse' : 'Expand'}
            onClick={() => setOver(s => ({ ...s, [p.id]: !open }))}>{ks.length ? (open ? '▾' : '▸') : '·'}</button>
          <span className="ft-dots">{swatchColors(p).map(c => <i key={c} style={{ background: c }} />)}</span>
          <span className="ft-name">{p.name}{ks.length > 0 && !open && <small> ({ks.length})</small>}</span>
          <span className="ft-chips">
            {p.marriages.map(m => {
              const s = m.partners.find(x => x !== p);
              return (
                <span key={'s' + m.id}>
                  <button className="ft-chip" onClick={() => goTo(s)}>♥ {s.name}</button>
                  {editing && <button className="ft-chip" aria-label="Edit marriage" onClick={() => ed.open('editMarriage', { marriageId: m.id })}>✎</button>}
                </span>
              );
            })}
            {others.map(c => <button key={'c' + c.id} className="ft-chip alt" onClick={() => goTo(c)}>↳ {c.name}</button>)}
          </span>
          {editing && <PersonActions person={p} />}
        </div>
        {open && ks.length > 0 && <ul>{ks.map(k => renderRow(k, depth + 1))}</ul>}
      </li>
    );
  };

  return (
    <div className="ft-mobile">
      <div className="ft-bar">
        <SearchBox onPick={goTo} />
        {editing && <button onClick={() => ed.open('little')}>＋ Add</button>}
      </div>
      <FamPicker ids={ids} counts={counts} fam={fam} onPick={(f) => { setFam(f); setFocus(null); }} />
      {editing && <FamActions famId={fam} />}
      <ul className="ft-tree" ref={treeRef}>{outline.roots.map(r => renderRow(r, 0))}</ul>
    </div>
  );
}

/* ───────────── shell ───────────── */
// tiny hash router: "#/admin" is the sign-in page, anything else is the tree
function useRoute() {
  const get = () => window.location.hash.replace(/^#/, '') || '/';
  const [route, setRoute] = useState(get);
  useEffect(() => {
    const f = () => setRoute(get());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return route;
}

function EditToggle() {
  const { canEdit, editing, setEditing } = useEditor();
  if (!canEdit) return null;
  return (
    <label className="ft-toggle">
      <input type="checkbox" checked={editing} onChange={e => setEditing(e.target.checked)} /> Edit mode
    </label>
  );
}

export default function FamilyTreeApp() {
  const mobile = useMediaQuery('(max-width: 768px)');
  const { isDay, sky } = useWeather();
  const route = useRoute();
  const { ready, error, errorCode, version } = useTreeData();
  const { isAdmin } = useAdmin();
  const onAdmin = route.startsWith('/admin');
  const known = ['/', '/admin', '/admin/signup', '/related'].includes(route);

  let body;
  if (!known) body = <ErrorPage code={404} />;
  else if (onAdmin) body = <AdminPage mode={route === '/admin/signup' ? 'signup' : 'signin'} />;
  else if (error) body = <ErrorPage code={errorCode || 'load-failed'} title="Couldn’t load the tree" message={error} />;
  else if (!ready) body = <p className="ft-status">Loading the tree…</p>;
  else if (tree.people.size === 0) body = <p className="ft-status">The tree is empty. Run the seed script to upload it.</p>;
  else if (route === '/related') body = <RelatedPage />;
  else body = mobile ? <MobileView version={version} /> : <FullView version={version} />;

  return (
    <div className="ft-root" data-time={isDay ? 'day' : 'night'} data-sky={sky}>
      <EditorProvider isAdmin={isAdmin}>
        <header>
          <h1>Sigma Kappa Mu Family Tree</h1>
          <nav className="ft-nav">
            <a className="ft-credit" href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>
            {route === '/' && <EditToggle />}
            {route !== '/related' && <a href="#/related">How are we related?</a>}
            {route === '/' ? <a href="#/admin">Admin</a> : <a href="#/">← Back to the tree</a>}
          </nav>
        </header>
        {body}
      </EditorProvider>
    </div>
  );
}