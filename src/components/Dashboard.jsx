// Dashboard.jsx
// -----------------------------------------------------------------------------
// Composition + the .map() pattern. Takes the most recent test and renders a
// StatusCard for each parameter. This "map an array to JSX" pattern is the most
// common thing you'll do in React.
// -----------------------------------------------------------------------------

import { PARAMETER_LIST } from '../data/parameters';
import StatusCard from './StatusCard';
import { chloramineCheck } from '../lib/chemistry';

export default function Dashboard({ latestTest }) {
  if (!latestTest) {
    return (
      <div className="card">
        <h2>Dashboard</h2>
        <p className="muted">No tests logged yet. Add one to see status here.</p>
      </div>
    );
  }

  const readings = latestTest.readings || {};

  // Diagnostic: chloramine gap between free and total chlorine.
  const chloramine = chloramineCheck(
    readings.freeChlorine ?? null,
    readings.totalChlorine ?? null
  );

  return (
    <div className="card">
      <h2>Dashboard</h2>
      <p className="muted">
        Latest test: {new Date(latestTest.date).toLocaleString()}
      </p>

      <div className="status-grid">
        {PARAMETER_LIST.map((p) => (
          <StatusCard
            key={p.key}
            parameter={p}
            value={readings[p.key] ?? null}
          />
        ))}
      </div>

      {chloramine.flag && (
        <div className="chloramine-flag">⚠️ {chloramine.message}</div>
      )}
    </div>
  );
}
