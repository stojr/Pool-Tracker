// TestHistory.jsx
// -----------------------------------------------------------------------------
// Rendering a list into table rows — the .map() pattern again, plus:
//  - keys (React needs a stable `key` per row to track them)
//  - per-cell range coloring (calls checkRange from chemistry.js)
//  - raising an event up (onDelete) rather than deleting locally
// -----------------------------------------------------------------------------

import { PARAMETER_LIST } from '../data/parameters';
import { checkRange } from '../lib/chemistry';

export default function TestHistory({ tests, onDelete }) {
  if (!tests || tests.length === 0) {
    return (
      <div className="card">
        <h2>History</h2>
        <p className="muted">No tests yet.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>History</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              {PARAMETER_LIST.map((p) => (
                <th key={p.key}>{p.short}</th>
              ))}
              <th>Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tests.map((t) => (
              <tr key={t.id}>
                <td className="nowrap">
                  {new Date(t.date).toLocaleDateString()}
                </td>
                {PARAMETER_LIST.map((p) => {
                  const value = t.readings?.[p.key] ?? null;
                  const status = checkRange(value, p.ideal);
                  return (
                    <td key={p.key} className={`cell-${status}`}>
                      {value === null ? '—' : value}
                    </td>
                  );
                })}
                <td className="notes-cell">{t.notes}</td>
                <td>
                  <button
                    className="btn-icon"
                    title="Delete"
                    onClick={() => onDelete(t.id)}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
