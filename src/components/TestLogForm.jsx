// TestLogForm.jsx
// -----------------------------------------------------------------------------
// A form built from controlled inputs. Instead of one useState per field, we
// hold all readings in a single state object and update it immutably. This is a
// common pattern once you have more than 2-3 related inputs.
//
// Note: NO <form> submit-with-page-reload. We handle the click in JS and call
// the onSave prop passed down from App. State lives up in App; this component
// just collects input and raises an event.
// -----------------------------------------------------------------------------

import { useState } from 'react';
import { PARAMETER_LIST } from '../data/parameters';

const EMPTY = {
  freeChlorine: '',
  pH: '',
  totalAlkalinity: '',
  cyanuricAcid: '',
  calciumHardness: '',
  totalChlorine: '',
};

export default function TestLogForm({ onSave }) {
  const [readings, setReadings] = useState(EMPTY);
  const [notes, setNotes] = useState('');

  // Update one field immutably: copy the object, overwrite one key.
  function updateField(key, value) {
    setReadings((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave() {
    // Convert '' -> null and strings -> numbers before saving.
    const parsed = {};
    for (const key of Object.keys(readings)) {
      parsed[key] = readings[key] === '' ? null : Number(readings[key]);
    }

    onSave({
      date: new Date().toISOString(),
      readings: parsed,
      notes,
    });

    // Reset the form.
    setReadings(EMPTY);
    setNotes('');
  }

  const hasAnyValue = Object.values(readings).some((v) => v !== '');

  return (
    <div className="card">
      <h2>Log a Test</h2>
      <p className="muted">Enter what you can read off the strip. Leave blanks empty.</p>

      <div className="log-grid">
        {PARAMETER_LIST.map((p) => (
          <div className="field" key={p.key}>
            <label htmlFor={`log-${p.key}`}>
              {p.short} <span className="hint">{p.unit}</span>
            </label>
            <input
              id={`log-${p.key}`}
              type="number"
              step="any"
              value={readings[p.key]}
              placeholder={`${p.ideal.min}–${p.ideal.max}`}
              onChange={(e) => updateField(p.key, e.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="field">
        <label htmlFor="notes">Notes (optional)</label>
        <input
          id="notes"
          type="text"
          value={notes}
          placeholder="e.g. after adding 6 lbs baking soda"
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <button className="btn" onClick={handleSave} disabled={!hasAnyValue}>
        Save test
      </button>
    </div>
  );
}
