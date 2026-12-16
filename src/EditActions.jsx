import { useEditor } from './editorContext.js';

export function PersonActions({ person }) {
  const { open } = useEditor();
  return (
    <div className="ft-actions">
      <button onClick={() => open('little', { parentId: person.id })}>Add Child</button>
      <button onClick={() => open('spouse', { personId: person.id })}>Add Spouse</button>
      <button onClick={() => open('editPerson', { personId: person.id })}>Edit</button>
      <button className="danger" onClick={() => open('editPerson', { personId: person.id, confirm: true })}>Delete</button>
    </div>
  );
}

export function MarriageActions({ marriage }) {
  const { open } = useEditor();
  return (
    <div className="ft-actions">
      <button onClick={() => open('little', { marriageId: marriage.id })}>Add Child</button>
      <button onClick={() => open('editMarriage', { marriageId: marriage.id })}>Edit</button>
      <button className="danger" onClick={() => open('editMarriage', { marriageId: marriage.id, confirm: true })}>Delete</button>
    </div>
  );
}

export function FamActions({ famId }) {
  const { open } = useEditor();
  return (
    <div className="ft-actions">
      <button onClick={() => open('fam')}>Add</button>
      <button onClick={() => open('editFam', { famId })}>Edit</button>
      <button className="danger" onClick={() => open('editFam', { famId, confirm: true })}>Delete</button>
    </div>
  );
}