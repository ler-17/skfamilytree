import { useState } from 'react';
import {
  createUserWithEmailAndPassword, deleteUser, signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase.js';
import useAdmin from './useAdmin.js';

const MESSAGES = {
  'auth/invalid-credential': 'That email and password don’t match.',
  'auth/invalid-email': 'That doesn’t look like an email address.',
  'auth/email-already-in-use': 'An account with that email already exists. Sign in instead, then enter your signup code.',
  'auth/weak-password': 'Please choose a longer password (at least 8 characters).',
  'auth/operation-not-allowed': 'Email/password sign-in isn’t turned on for this project.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'Couldn’t reach the server. Check your connection.',
  'bad-code': 'That signup code isn’t valid.',
};
const badCode = () => Object.assign(new Error('bad code'), { code: 'bad-code' });

async function claimAdmin(uid, code) {
  try {
    await setDoc(doc(db, 'admins', uid), { role: 'admin', code });
    return true;
  } catch (err) {
    if (err.code === 'permission-denied') return false;
    throw err;
  }
}

export default function AdminPage({ mode = 'signin' }) {
  const { loading, user, isAdmin } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try { await fn(); }
    catch (err) { setError(MESSAGES[err.code] || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };

  const signIn = (e) => {
    e.preventDefault();
    run(async () => {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    });
  };

  const createAccount = (e) => {
    e.preventDefault();
    run(async () => {
      const { user: created } = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (!(await claimAdmin(created.uid, code.trim()))) {
        await deleteUser(created).catch(() => {}); 
        throw badCode();
      }
      setPassword('');
      setCode('');
    });
  };

  const redeem = (e) => {
    e.preventDefault();
    run(async () => {
      if (!(await claimAdmin(user.uid, code.trim()))) throw badCode();
      setCode('');
    });
  };

  if (loading && !busy) return <div className="ft-admin"><p>Checking your sign-in…</p></div>;

  if (user && !busy) {
    return (
      <div className="ft-admin">
        <h2>{isAdmin ? 'Admin' : 'Signed in'}</h2>
        <p>Signed in as <b>{user.email}</b>.</p>
        {isAdmin ? (
          <p>You have admin access. Editing tools will appear here.</p>
        ) : (
          <>
            <p>This account isn’t an admin yet. If you have a signup code, enter it to become one.</p>
            <form onSubmit={redeem}>
              <label>Signup code
                <input type="password" autoComplete="off" value={code} onChange={e => setCode(e.target.value)} required />
              </label>
              {error && <p className="ft-err" role="alert">{error}</p>}
              <button type="submit" disabled={busy}>Become an admin</button>
            </form>
          </>
        )}
        <button onClick={() => signOut(auth)}>Sign out</button>
      </div>
    );
  }

  return (
    <div className="ft-admin">
      <h2>{signup ? 'Create an admin account' : 'Admin sign-in'}</h2>
      <form onSubmit={signup ? createAccount : signIn}>
        <label>Email
          <input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required />
        </label>
        <label>Password
          <input type="password" autoComplete={signup ? 'new-password' : 'current-password'}
            minLength={signup ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} required />
        </label>
        {signup && (
          <label>Signup code
            <input type="password" autoComplete="off" value={code} onChange={e => setCode(e.target.value)} required />
          </label>
        )}
        {error && <p className="ft-err" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? (signup ? 'Creating account…' : 'Signing in…') : (signup ? 'Create account' : 'Sign in')}
        </button>
      </form>
      <p className="ft-alt">
        {signup
          ? <>Already have an account? <a href="#/admin">Sign in</a></>
          : <>Have a signup code? <a href="#/admin/signup">Create an admin account</a></>}
      </p>
    </div>
  );
}