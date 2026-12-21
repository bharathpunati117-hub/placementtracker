import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';
import Dashboard from './components/Dashboard.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import StatusFilter from './components/StatusFilter.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import AuthScreen from './components/AuthScreen.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('placement_token');
    if (!token) {
      setCheckingSession(false);
      return;
    }
    api.setToken(token);
    api.getMe()
      .then((result) => setUser(result.user))
      .catch(() => {
        localStorage.removeItem('placement_token');
        api.setToken(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const load = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([api.getApplications(filter), api.getStats()]);
      setApps(list);
      setStats(s);
      setError('');
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    load();
  }, [load, user]);

  // Wrap API calls so form errors show a readable message
  const run = async (fn) => {
    try { await fn(); await load(); } catch (err) { throw new Error(api.errorMessage(err)); }
  };

  const add = (data) => run(() => api.createApplication(data));
  const save = (data) => run(async () => { await api.updateApplication(editing._id, data); setEditing(null); });
  const changeStatus = (app, status) => run(() => api.updateApplication(app._id, { status })).catch((e) => setError(e.message));
  const remove = (app) => {
    if (!window.confirm(`Delete ${app.company} - ${app.role}?`)) return;
    run(() => api.deleteApplication(app._id)).catch((e) => setError(e.message));
  };

  const logout = () => {
    localStorage.removeItem('placement_token');
    api.setToken(null);
    setUser(null);
  };

  if (checkingSession) return <main className="page"><p className="muted">Checking your session…</p></main>;
  if (!user) return <AuthScreen onAuthenticated={setUser} />;

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <h1>Placement Tracker</h1>
          <p>Every application, deadline and interview in one place.</p>
        </div>
        <div className="account">
          <span>{user.name}</span>
          <button type="button" onClick={logout}>Log out</button>
        </div>
      </header>

      <Dashboard stats={stats} />

      <ApplicationForm key={editing?._id || 'new'} initial={editing} onSave={editing ? save : add} onCancel={() => setEditing(null)} />

      {error && <p className="error banner" role="alert">{error}</p>}

      <StatusFilter value={filter} onChange={setFilter} />
      <ApplicationList apps={apps} loading={loading} filter={filter} onStatus={changeStatus} onEdit={setEditing} onDelete={remove} />
    </main>
  );
}
