import { STATUSES } from '../statuses.js';

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function ApplicationCard({ app, onStatus, onEdit, onDelete }) {
  const closed = ['Offer', 'Rejected'].includes(app.status);
  const overdue = app.deadline && !closed && new Date(app.deadline) < new Date(new Date().toDateString());

  return (
    <li className={`card st-${app.status}`}>
      <div className="card-main">
        <h3>{app.company}</h3>
        <p className="role">{app.role}</p>
        {app.deadline && (
          <p className={overdue ? 'deadline overdue' : 'deadline'}>
            {overdue ? 'Overdue since ' : 'Deadline '}{fmt(app.deadline)}
          </p>
        )}
        {app.notes && <p className="notes">{app.notes}</p>}
        {app.link && <a href={app.link} target="_blank" rel="noreferrer">Open posting</a>}
      </div>
      <div className="card-side">
        <select aria-label={`Status for ${app.company}`} value={app.status} onChange={(e) => onStatus(app, e.target.value)}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <div className="actions">
          <button onClick={() => onEdit(app)}>Edit</button>
          <button className="danger" onClick={() => onDelete(app)}>Delete</button>
        </div>
      </div>
    </li>
  );
}
