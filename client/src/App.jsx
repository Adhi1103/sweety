import { useState } from 'react';
import AuthForm from './AuthForm.jsx';
import Dashboard from './Dashboard.jsx';

export default function App() {
  const [name, setName] = useState(localStorage.getItem('name'));

  function login({ token, name }) {
    localStorage.setItem('token', token);
    localStorage.setItem('name', name);
    setName(name);
  }

  function logout() {
    localStorage.clear();
    setName(null);
  }

  return (
    <main>
      <h1>Sweety</h1>
      {name ? <Dashboard name={name} onLogout={logout} /> : <AuthForm onLogin={login} />}
    </main>
  );
}
