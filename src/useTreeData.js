import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from './firebase.js';
import { buildTree } from './treeData.js';

export default function useTreeData() {
  const [state, setState] = useState({ ready: false, error: null, errorCode: null, version: 0 });

  useEffect(() => {
    const data = {};
    let timer = null;
    const rebuild = () => {
      if (!data.people || !data.marriages || !data.families) return;
      try {
        buildTree(data);
        setState(s => ({ ready: true, error: null, errorCode: null, version: s.version + 1 }));
      } catch (e) {
        setState(s => ({ ...s, error: e.message, errorCode: e.code || 'build-failed' }));
      }
    };
    const unsubs = ['people', 'marriages', 'families'].map(name =>
      onSnapshot(
        collection(db, name),
        snap => {
          data[name] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          clearTimeout(timer);
          timer = setTimeout(rebuild, 60);    
        },
        err => setState(s => ({ ...s, error: err.message, errorCode: err.code || 'load-failed' })),
      ));
    return () => { clearTimeout(timer); unsubs.forEach(u => u()); };
  }, []);

  return state;
}