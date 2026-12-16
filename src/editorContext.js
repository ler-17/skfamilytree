import { createContext, useContext } from 'react';

const none = { canEdit: false, editing: false, saving: false, sheet: null, setEditing() {}, open() {}, close() {}, async save() {} };
export const EditorContext = createContext(none);
export const useEditor = () => useContext(EditorContext);