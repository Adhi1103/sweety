import { useState } from 'react';
import { api } from './api.js';

export default function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      if (isNew) await api('/auth/register', { method: 'POST', body: form });
      onLogin(await api('/auth/login', { method: 'POST', body: form }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="box" onSubmit={submit} noValidate>
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      {isNew && <label>Name<input name="name" value={form.name} onChange={update} /></label>}
      <label>Email<input name="email" type="email" value={form.email} onChange={update} /></label>
      <label>Password<input name="password" type="password" value={form.password} onChange={update} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button>{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  );
}
