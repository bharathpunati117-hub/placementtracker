import ApplicationCard from './ApplicationCard.jsx';

export default function ApplicationList({ apps, loading, filter, ...handlers }) {
  if (loading) return <p className="muted">Loading applications…</p>;
  if (!apps.length) {
    return <p className="muted">{filter ? `No applications with status ${filter}.` : 'No applications yet. Add your first one above.'}</p>;
  }
  return (
    <ul className="list">
      {apps.map((a) => <ApplicationCard key={a._id} app={a} {...handlers} />)}
    </ul>
  );
}
