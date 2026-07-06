// TrendChart.jsx
// -----------------------------------------------------------------------------
// A per-parameter trend line using Recharts (a charting library you've used
// before). Shows how a reading moves over time, with the ideal range shaded so
// you can see drift toward trouble at a glance.
//
// TODO (learning exercise): a chart is rendered for FC and pH by default. Add
// the remaining parameters by extending the `charted` list below — one line
// each. This is intentionally left as a copy-paste-and-adjust task.
// -----------------------------------------------------------------------------

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  ResponsiveContainer,
} from 'recharts';
import { PARAMETERS } from '../data/parameters';

// Which parameters get a chart. Extend this to add more.
const CHARTED_KEYS = ['freeChlorine', 'pH'];

export default function TrendChart({ tests }) {
  if (!tests || tests.length < 2) {
    return (
      <div className="card">
        <h2>Trends</h2>
        <p className="muted">
          Log at least two tests to see trends over time.
        </p>
      </div>
    );
  }

  // Oldest -> newest for left-to-right time axis.
  const ordered = [...tests].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  return (
    <div className="card">
      <h2>Trends</h2>
      {CHARTED_KEYS.map((key) => {
        const parameter = PARAMETERS[key];
        const data = ordered.map((t) => ({
          date: new Date(t.date).toLocaleDateString(),
          value: t.readings?.[key] ?? null,
        }));

        return (
          <div key={key} className="chart-block">
            <h3>{parameter.label}</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: -8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8ea" />
                {/* Shaded ideal band */}
                <ReferenceArea
                  y1={parameter.ideal.min}
                  y2={parameter.ideal.max}
                  fill="#2f8a5b"
                  fillOpacity={0.08}
                />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={40} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#0e5d76"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );
      })}
      <p className="muted hint">
        Shaded band = ideal range. Extend <code>CHARTED_KEYS</code> in
        TrendChart.jsx to add more parameters.
      </p>
    </div>
  );
}
