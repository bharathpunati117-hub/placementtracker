import { useState } from 'react';
import { STATUSES } from '../statuses.js';

const empty = { company: '', role: '', link: '', deadline: '', status: 'Applied', notes: '' };

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial ? { ...empty, ...initial, deadline: initial.deadline ? initial.deadline.slice(0, 10) : '' } : empty
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return setError('Company and role are required.');
    setSaving(true);
    setError('');
    try {
      await onSave(form);
      if (!initial) setForm(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2>{initial ? 'Edit application' : 'Add application'}</h2>
      <div className="row">
        <label>Company *<input name="company" value={form.company} onChange={set} /></label>
        <label>Role *<input name="role" value={form.role} onChange={set} /></label>
      </div>
      <div className="row">
        <label>Status
          <select name="status" value={form.status} onChange={set}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Deadline<input type="date" name="deadline" value={form.deadline} onChange={set} /></label>
      </div>
      <label>Application link<input name="link" value={form.link} onChange={set} placeholder="https://" /></label>
      <label>Notes<textarea name="notes" rows="2" value={form.notes} onChange={set} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="primary" disabled={saving}>{saving ? 'Saving…' : initial ? 'Save changes' : 'Add application'}</button>
        {initial && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
