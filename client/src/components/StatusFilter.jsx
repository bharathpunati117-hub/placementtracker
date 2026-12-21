import { STATUSES } from '../statuses.js';

export default function StatusFilter({ value, onChange }) {
  return (
    <div className="filter" role="group" aria-label="Filter by status">
      {['All', ...STATUSES].map((s) => {
        const active = (s === 'All' && !value) || s === value;
        return (
          <button key={s} className={active ? 'chip active' : 'chip'} onClick={() => onChange(s === 'All' ? '' : s)}>
            {s}
          </button>
        );
      })}
    </div>
  );
}
