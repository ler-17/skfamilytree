import { useEffect, useMemo, useState } from 'react';
import { EditorContext } from './editorContext.js';
import EditorSheet from './EditorSheet.jsx';
import './Editor.css';

export function EditorProvider({ isAdmin, children }) {
  const [editing, setEditing] = useState(false);
  const [sheet, setSheet] = useState(null);       // { form, preset }
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);      // { ok, text, code? }
  const on = isAdmin && editing;

  useEffect(() => { if (!isAdmin) setEditing(false); }, [isAdmin]);
  useEffect(() => { if (!on) setSheet(null); }, [on]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), toast.ok ? 3500 : 10000);
    return () => clearTimeout(t);
  }, [toast]);

  const value = useMemo(() => ({
    canEdit: isAdmin,
    editing: on,
    setEditing,
    saving,
    sheet,
    open: (form, preset = {}) => setSheet({ form, preset }),
    close: () => setSheet(null),
    // runs a change; closes the form and shows a message either way
    async save(fn) {
      setSaving(true);
      try {
        await fn();
        setSheet(null);
        setToast({ ok: true, text: 'Changes saved!' });
      } catch (err) {
        console.error(err);
        setToast({ ok: false, text: "Something went wrong. Couldn't save changes.", code: err.code || err.name || 'unknown' });
      } finally {
        setSaving(false);
      }
    },
  }), [isAdmin, on, saving, sheet]);

  return (
    <EditorContext.Provider value={value}>
      {children}
      {on && sheet && <EditorSheet />}
      {toast && (
        <div className={'ft-toast ' + (toast.ok ? 'ok' : 'bad')} role="status" aria-live="polite">
          <span>{toast.text}</span>
          {toast.code && <small>Error code: {toast.code}</small>}
          <button aria-label="Dismiss" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </EditorContext.Provider>
  );
}