import { useState } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './firebase.js';
import useAdmin from './useAdmin.js';

const MESSAGES = {
  'auth/invalid-credential': 'That email and password don’t match.',
  'auth/invalid-email': 'Please enter a valid email.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'Couldn’t reach the server. Check your connection.',
};

export default function AdminPage() {
  const { loading, user, isAdmin } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch (err) {
      setError(MESSAGES[err.code] || 'Couldn’t sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="ft-admin"><p>Checking your sign-in…</p></div>;

  if (user) {
    return (
      <div className="ft-admin">
        <h2>{isAdmin ? 'Admin' : 'Signed in'}</h2>
        <p>Signed in as <b>{user.email}</b>.</p>
        {isAdmin
          ? <p>You have admin access. Editing tools will appear here.</p>
          : <p>This account isn’t an admin, so it can’t edit the tree.</p>}
        <button onClick={() => signOut(auth)}>Sign out</button>
      </div>
    );
  }

  return (
    <div className="ft-admin">
      <h2>Admin sign-in</h2>
      <form onSubmit={submit}>
        <label>Email
          <input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required />
        </label>
        <label>Password
          <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
        </label>
        {error && <p className="ft-err" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}