// StatusCard.jsx
// -----------------------------------------------------------------------------
// A small, "dumb" presentational component. Give it props, it renders. It holds
// no state and makes no decisions beyond how to display what it's handed.
// Reusable: the Dashboard renders one of these per parameter.
// -----------------------------------------------------------------------------

import { checkRange } from '../lib/chemistry';

export default function StatusCard({ parameter, value }) {
  const status = checkRange(value, parameter.ideal);

  const statusLabel = {
    low: 'Low',
    ok: 'In range',
    high: 'High',
    unknown: 'No data',
  }[status];

  return (
    <div className={`status-card status-${status}`}>
      <div className="status-short">{parameter.short}</div>
      <div className="status-value">
        {value === null || value === undefined ? '—' : value}
        <span className="status-unit">{parameter.unit}</span>
      </div>
      <div className="status-label">{parameter.label}</div>
      <div className="status-badge">{statusLabel}</div>
      <div className="status-ideal">
        Ideal {parameter.ideal.min}–{parameter.ideal.max}
      </div>
    </div>
  );
}
