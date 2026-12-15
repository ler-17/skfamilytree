import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase.js';

export default function useAdmin() {
  const [s, setS] = useState({ loading: true, user: null, isAdmin: false });

  useEffect(() => {
    let unsubDoc = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubDoc) { unsubDoc(); unsubDoc = null; }
      if (!user) { setS({ loading: false, user: null, isAdmin: false }); return; }
      setS({ loading: true, user, isAdmin: false });
      unsubDoc = onSnapshot(
        doc(db, 'admins', user.uid),
        (snap) => setS({ loading: false, user, isAdmin: snap.exists() }),
        (err) => { console.error('admin check failed:', err.code); setS({ loading: false, user, isAdmin: false }); },
      );
    });
    return () => { if (unsubDoc) unsubDoc(); unsubAuth(); };
  }, []);

  return s;
}