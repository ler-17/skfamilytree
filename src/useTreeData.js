import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from './firebase.js';
import { buildTree } from './treeData.js';

export default function useTreeData() {
  const [state, setState] = useState({ ready: false, error: null, version: 0 });

  useEffect(() => {
    const data = {};
    const rebuild = () => {
      if (!data.people || !data.marriages || !data.families) return;   // wait for all three
      try {
        buildTree(data);
        setState(s => ({ ready: true, error: null, version: s.version + 1 }));
      } catch (e) {
        setState(s => ({ ...s, error: e.message }));
      }
    };
    const unsubs = ['people', 'marriages', 'families'].map(name =>
      onSnapshot(
        collection(db, name),
        snap => { data[name] = snap.docs.map(d => ({ id: d.id, ...d.data() })); rebuild(); },
        err => setState(s => ({ ...s, error: err.message })),
      ));
    return () => unsubs.forEach(u => u());
  }, []);

  return state;
}