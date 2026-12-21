import { STATUSES } from '../statuses.js';

export default function Dashboard({ stats }) {
  return (
    <section className="dashboard" aria-label="Application counts">
      <div className="total">
        <strong>{stats?.total ?? 0}</strong>
        <span>applications</span>
      </div>
      {STATUSES.map((s) => (
        <div key={s} className={`count st-${s}`}>
          <strong>{stats?.byStatus?.[s] ?? 0}</strong>
          <span>{s}</span>
        </div>
      ))}
    </section>
  );
}
