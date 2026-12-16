import { useState } from 'react';
import { tree, families, famLabel } from './familytree.js';
import { useEditor } from './editorContext.js';
import {
  addPerson, addSpouse, updatePerson, deletePerson, deleteMarriage, addFam, updateFam, deleteFam,
} from './treeActions.js';

const TITLES = {
  little: 'Add Little', person: 'Add Person', fam: 'Add Fam', spouse: 'Add Spouse',
  editPerson: 'Edit Person', editFam: 'Edit Fam', editMarriage: 'Edit Marriage',
};
const famColor = (f) => families[f]?.color || families[families[f]?.blendOf?.[0]]?.color || '#999';
const findMarriage = (id) => tree.marriageList.find(m => m.id === id);
const spouseOf = (m, p) => m.partners.find(x => x !== p);
const defaultFams = (parentId, marriageId) => {
  const m = marriageId && findMarriage(marriageId);
  const src = m ? m.partners : (tree.people.get(parentId) ? [tree.people.get(parentId)] : []);
  return [...new Set(src.flatMap(p => p.families))];
};

function PersonPicker({ label, value, onChange, exclude }) {
  const [q, setQ] = useState('');
  const p = value && tree.people.get(value);
  const needle = q.trim().toLowerCase();
  const hits = needle
    ? [...tree.people.values()].filter(x => x.id !== exclude && x.name.toLowerCase().includes(needle)).slice(0, 6)
    : [];
  return (
    <div className="ft-field">
      <span>{label}</span>
      {p ? (
        <div className="ft-picked">{p.name} <small>{famLabel(p.families[0])}</small>
          <button type="button" aria-label="Clear" onClick={() => onChange(null)}>×</button></div>
      ) : (
        <div className="ft-search">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search for a person…" />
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

function FamChips({ value, onChange }) {
  const toggle = (f) => onChange(value.includes(f) ? value.filter(x => x !== f) : [...value, f]);
  return (
    <div className="ft-field">
      <span>Fams</span>
      <div className="ft-famchips">
        {Object.keys(families).map(f => (
          <button type="button" key={f} className={'ft-chip' + (value.includes(f) ? ' on' : '')}
            aria-pressed={value.includes(f)} onClick={() => toggle(f)}>
            <i style={{ background: famColor(f) }} />{famLabel(f)}
          </button>
        ))}
      </div>
    </div>
  );
}

function NameField({ value, onChange, label = 'Name', required = true }) {
  return (
    <label className="ft-field"><span>{label}</span>
      <input value={value} maxLength={60} required={required} onChange={e => onChange(e.target.value)} />
    </label>
  );
}

function Confirm({ text, blocked, onYes, onNo, saving }) {
  return (
    <div className="ft-confirm" role="alertdialog">
      <p>{blocked || text}</p>
      <div className="ft-formactions">
        {!blocked && <button type="button" className="danger" disabled={saving} onClick={onYes}>Yes, delete</button>}
        <button type="button" onClick={onNo}>{blocked ? 'OK' : 'Cancel'}</button>
      </div>
    </div>
  );
}

/* ── the three "add" forms ── */
function AddLittleForm({ preset }) {
  const { save, saving } = useEditor();
  const fixed = !!preset.marriageId;              
  const [parentId, setParentId] = useState(preset.parentId || null);
  const [marriageId, setMarriageId] = useState(preset.marriageId || '');
  const [name, setName] = useState('');
  const [fams, setFams] = useState(() => defaultFams(preset.parentId, preset.marriageId));
  const parent = parentId ? tree.people.get(parentId) : null;
  const marriage = marriageId ? findMarriage(marriageId) : null;
  const ready = (parent || marriage) && name.trim() && fams.length;

  const pickParent = (id) => { setParentId(id); setMarriageId(''); setFams(defaultFams(id, '')); };
  const pickMarriage = (id) => { setMarriageId(id); setFams(defaultFams(parentId, id)); };
  const submit = (e) => {
    e.preventDefault();
    save(() => addPerson({ name, fams, parentKind: marriageId ? 'marriage' : 'person', parentId: marriageId || parentId }));
  };

  return (
    <form onSubmit={submit}>
      {fixed
        ? <p>Child of <b>{marriage ? marriage.label : 'a marriage that no longer exists'}</b></p>
        : <PersonPicker label="Big (parent)" value={parentId} onChange={pickParent} />}
      {!fixed && parent && parent.marriages.length > 0 && (
        <label className="ft-field"><span>With spouse</span>
          <select value={marriageId} onChange={e => pickMarriage(e.target.value)}>
            <option value="">No spouse (only {parent.name})</option>
            {parent.marriages.map(m => <option key={m.id} value={m.id}>{spouseOf(m, parent).name}</option>)}
          </select>
        </label>
      )}
      <NameField value={name} onChange={setName} />
      <FamChips value={fams} onChange={setFams} />
      <div className="ft-formactions"><button type="submit" disabled={saving || !ready}>{saving ? 'Saving…' : 'Add Little'}</button></div>
    </form>
  );
}

function AddPersonForm() {
  const { save, saving } = useEditor();
  const [name, setName] = useState('');
  const [fams, setFams] = useState([]);
  return (
    <form onSubmit={(e) => { e.preventDefault(); save(() => addPerson({ name, fams })); }}>
      <p className="ft-hint">A person with no parent, such as a new fam founder. To add someone’s child or spouse, use that person’s buttons.</p>
      <NameField value={name} onChange={setName} />
      <FamChips value={fams} onChange={setFams} />
      <div className="ft-formactions"><button type="submit" disabled={saving || !name.trim() || !fams.length}>{saving ? 'Saving…' : 'Add Person'}</button></div>
    </form>
  );
}

function AddFamForm() {
  const { save, saving } = useEditor();
  const [name, setName] = useState('');
  const [color, setColor] = useState('#8888cc');
  const [root, setRoot] = useState(null);
  return (
    <form onSubmit={(e) => { e.preventDefault(); save(() => addFam({ name, color, root })); }}>
      <NameField value={name} onChange={setName} label="Name (optional)" required={false} />
      <label className="ft-field"><span>Color</span><input type="color" value={color} onChange={e => setColor(e.target.value)} /></label>
      <PersonPicker label="Founder (optional)" value={root} onChange={setRoot} />
      <div className="ft-formactions"><button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add Fam'}</button></div>
    </form>
  );
}

function AddSpouseForm({ preset }) {
  const { save, saving } = useEditor();
  const person = tree.people.get(preset.personId);
  const [mode, setMode] = useState('existing');
  const [spouseId, setSpouseId] = useState(null);
  const [name, setName] = useState('');
  const [fams, setFams] = useState([]);
  if (!person) return <p>That person no longer exists.</p>;
  const ready = mode === 'existing' ? !!spouseId : name.trim() && fams.length;
  const submit = (e) => {
    e.preventDefault();
    save(() => addSpouse(mode === 'existing' ? { personId: person.id, spouseId } : { personId: person.id, name, fams }));
  };
  return (
    <form onSubmit={submit}>
      <p>Spouse for <b>{person.name}</b></p>
      <div className="ft-tabs">
        <button type="button" className={mode === 'existing' ? 'on' : ''} onClick={() => setMode('existing')}>Someone in the tree</button>
        <button type="button" className={mode === 'new' ? 'on' : ''} onClick={() => setMode('new')}>New person</button>
      </div>
      {mode === 'existing'
        ? <PersonPicker label="Spouse" value={spouseId} onChange={setSpouseId} exclude={person.id} />
        : <><NameField value={name} onChange={setName} /><FamChips value={fams} onChange={setFams} /></>}
      <div className="ft-formactions"><button type="submit" disabled={saving || !ready}>{saving ? 'Saving…' : 'Add Spouse'}</button></div>
    </form>
  );
}

/* ── the three "edit" forms ── */
function EditPersonForm({ preset }) {
  const { save, saving } = useEditor();
  const person = tree.people.get(preset.personId);
  const [name, setName] = useState(person ? person.name : '');
  const [fams, setFams] = useState(person ? person.families : []);
  const [confirm, setConfirm] = useState(!!preset.confirm);
  if (!person) return <p>That person no longer exists.</p>;
  const kids = person.children.length;
  if (confirm) {
    return (
      <Confirm saving={saving} onNo={() => setConfirm(false)}
        blocked={kids ? `${person.name} has ${kids} ${kids === 1 ? 'child' : 'children'} in the tree. Remove them first.` : ''}
        text={`Delete ${person.name}?${person.marriages.length ? ' Their marriage will be removed too.' : ''} This can’t be undone.`}
        onYes={() => save(() => deletePerson(person.id))} />
    );
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); save(() => updatePerson(person.id, { name, fams })); }}>
      <NameField value={name} onChange={setName} />
      <FamChips value={fams} onChange={setFams} />
      <div className="ft-formactions">
        <button type="submit" disabled={saving || !name.trim() || !fams.length}>{saving ? 'Saving…' : 'Save'}</button>
        <button type="button" className="danger" onClick={() => setConfirm(true)}>Delete</button>
      </div>
    </form>
  );
}

function FamFields({ famId, confirmFirst }) {
  const { save, saving } = useEditor();
  const f = families[famId];
  const [name, setName] = useState(f.name || '');
  const [color, setColor] = useState(f.color || '#888888');
  const [root, setRoot] = useState(f.root || null);
  const [confirm, setConfirm] = useState(!!confirmFirst);
  const members = [...tree.people.values()].filter(p => p.families.includes(famId)).length;
  if (confirm) {
    return (
      <Confirm saving={saving} onNo={() => setConfirm(false)}
        blocked={members ? `${members} ${members === 1 ? 'person is' : 'people are'} still in ${famLabel(famId)}. Edit them first.` : ''}
        text={`Delete ${famLabel(famId)}? This can’t be undone.`}
        onYes={() => save(() => deleteFam(famId))} />
    );
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); save(() => updateFam(famId, { name, color, root })); }}>
      <NameField value={name} onChange={setName} label="Name (blank = unnamed)" required={false} />
      {!f.blendOf && <label className="ft-field"><span>Color</span><input type="color" value={color} onChange={e => setColor(e.target.value)} /></label>}
      <PersonPicker label="Founder (optional)" value={root} onChange={setRoot} />
      <p className="ft-hint">{members} {members === 1 ? 'person' : 'people'} in this fam.</p>
      <div className="ft-formactions">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <button type="button" className="danger" onClick={() => setConfirm(true)}>Delete</button>
      </div>
    </form>
  );
}

function EditFamForm({ preset }) {
  const ids = Object.keys(families);
  const [famId, setFamId] = useState(families[preset.famId] ? preset.famId : ids[0]);
  if (!ids.length) return <p>There are no fams yet.</p>;
  return (
    <>
      <label className="ft-field"><span>Fam</span>
        <select value={famId} onChange={e => setFamId(e.target.value)}>
          {ids.map(f => <option key={f} value={f}>{famLabel(f)}</option>)}
        </select>
      </label>
      <FamFields key={famId} famId={famId} confirmFirst={preset.confirm && famId === preset.famId} />
    </>
  );
}

function EditMarriageForm({ preset }) {
  const { save, saving, open } = useEditor();
  const m = findMarriage(preset.marriageId);
  const [confirm, setConfirm] = useState(!!preset.confirm);
  if (!m) return <p>That marriage no longer exists.</p>;
  const kids = m.children.length;
  if (confirm) {
    return (
      <Confirm saving={saving} onNo={() => setConfirm(false)}
        blocked={kids ? `${m.label} has ${kids} ${kids === 1 ? 'child' : 'children'}. Remove them first.` : ''}
        text={`Delete the marriage ${m.label}? Both people stay in the tree. This can’t be undone.`}
        onYes={() => save(() => deleteMarriage(m.id))} />
    );
  }
  return (
    <div>
      <p><b>{m.label}</b></p>
      <p className="ft-hint">{kids ? m.children.map(c => c.name).join(', ') : 'No children yet.'}</p>
      <div className="ft-formactions">
        <button type="button" onClick={() => open('little', { marriageId: m.id })}>Add Child</button>
        <button type="button" className="danger" onClick={() => setConfirm(true)}>Delete</button>
      </div>
    </div>
  );
}

export default function EditorSheet() {
  const { sheet, close, open } = useEditor();
  const { form, preset } = sheet;
  const adding = ['little', 'person', 'fam'].includes(form);
  const forms = {
    little: AddLittleForm, person: AddPersonForm, fam: AddFamForm, spouse: AddSpouseForm,
    editPerson: EditPersonForm, editFam: EditFamForm, editMarriage: EditMarriageForm,
  };
  const Form = forms[form];
  return (
    <div className="ft-overlay" onClick={close}>
      <div className="ft-sheet" role="dialog" aria-modal="true" aria-label={TITLES[form]} onClick={e => e.stopPropagation()}>
        <div className="ft-sheet-head">
          <h2>{TITLES[form]}</h2>
          <button className="ft-x" onClick={close} aria-label="Close">×</button>
        </div>
        {adding && (
          <div className="ft-tabs">
            {['little', 'person', 'fam'].map(k => (
              <button key={k} className={k === form ? 'on' : ''} onClick={() => open(k)}>{TITLES[k]}</button>
            ))}
          </div>
        )}
        <Form key={JSON.stringify(sheet)} preset={preset} />
      </div>
    </div>
  );
}