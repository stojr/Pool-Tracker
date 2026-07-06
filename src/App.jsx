// App.jsx
// -----------------------------------------------------------------------------
// The top of the tree. State lives HIGH here and flows DOWN as props; children
// raise events UP (onSave, onDelete) that mutate this state. This "lift state
// up" pattern is how data-heavy React apps stay predictable.
//
// Trace the loop once and you understand React:
//   TestLogForm submit -> onSave -> setTests -> localStorage
//     -> Dashboard/History/Trends re-render with new data.
// -----------------------------------------------------------------------------

import { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import Dashboard from './components/Dashboard';
import TestLogForm from './components/TestLogForm';
import TestHistory from './components/TestHistory';
import TrendChart from './components/TrendChart';
import DosingCalculator from './components/DosingCalculator';

const TABS = ['Dashboard', 'Log', 'History', 'Trends', 'Calculator', 'Settings'];

export default function App() {
  // Persisted state via our custom hook.
  const [tests, setTests] = useLocalStorage('pool-tracker:tests', []);
  const [settings, setSettings] = useLocalStorage('pool-tracker:settings', {
    poolVolumeGallons: 25000,
  });

  const [activeTab, setActiveTab] = useState('Dashboard');

  // Newest first for display.
  const sortedTests = [...tests].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
  const latestTest = sortedTests[0] ?? null;

  // Event handlers passed down to children.
  function handleSave(test) {
    const withId = { id: String(Date.now()), ...test };
    setTests((prev) => [withId, ...prev]);
    setActiveTab('Dashboard');
  }

  function handleDelete(id) {
    setTests((prev) => prev.filter((t) => t.id !== id));
  }

  function handleVolumeChange(gallons) {
    setSettings((prev) => ({ ...prev, poolVolumeGallons: gallons }));
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Pool Tracker</h1>
        <p className="tagline">Log &bull; trend &bull; dose</p>
      </header>

      <nav className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`tab ${activeTab === tab ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      <main className="content">
        {activeTab === 'Dashboard' && <Dashboard latestTest={latestTest} />}
        {activeTab === 'Log' && <TestLogForm onSave={handleSave} />}
        {activeTab === 'History' && (
          <TestHistory tests={sortedTests} onDelete={handleDelete} />
        )}
        {activeTab === 'Trends' && <TrendChart tests={sortedTests} />}
        {activeTab === 'Calculator' && (
          <DosingCalculator volumeGallons={settings.poolVolumeGallons} />
        )}
        {activeTab === 'Settings' && (
          <Settings
            volume={settings.poolVolumeGallons}
            onVolumeChange={handleVolumeChange}
          />
        )}
      </main>

      <footer className="app-footer">
        Estimates only — verify against product labels. Data is stored in this
        browser only.
      </footer>
    </div>
  );
}

// Small inline component — kept here since it's tiny and App-specific.
function Settings({ volume, onVolumeChange }) {
  return (
    <div className="card">
      <h2>Settings</h2>
      <div className="field">
        <label htmlFor="volume">Pool volume (gallons)</label>
        <input
          id="volume"
          type="number"
          step="500"
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
        />
        <span className="hint">
          Used to scale all dose calculations. Default 25,000.
        </span>
      </div>
    </div>
  );
}
