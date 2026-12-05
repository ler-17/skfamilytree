import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase.js';

export default function useAdmin() {
  const [s, setS] = useState({ loading: true, user: null, isAdmin: false });

  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (!user) { setS({ loading: false, user: null, isAdmin: false }); return; }
    setS({ loading: true, user, isAdmin: false });
    let isAdmin = false;
    try { isAdmin = (await getDoc(doc(db, 'admins', user.uid))).exists(); } catch { /* not an admin */ }
    setS({ loading: false, user, isAdmin });
  }), []);

  return s;
}