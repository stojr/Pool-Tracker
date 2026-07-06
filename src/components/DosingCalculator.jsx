// DosingCalculator.jsx
// -----------------------------------------------------------------------------
// THE CORE REACT LOOP: controlled inputs -> state -> derived output.
//
// - Each input reads its value FROM state and updates state onChange.
//   The input doesn't own its value; state does. (This is "controlled inputs".)
// - The dose result is DERIVED by calling chemistry.js on every render. We
//   don't store the answer — we recompute it from inputs. Always correct.
//
// Analogy: inputs = slicers, state = filter context, output = a measure that
// recalculates whenever the filter changes.
// -----------------------------------------------------------------------------

import { useState } from 'react';
import { PARAMETER_LIST, PARAMETERS } from '../data/parameters';
import { calculateDose } from '../lib/chemistry';

export default function DosingCalculator({ volumeGallons }) {
  // Which parameter are we dosing? Default to free chlorine.
  const [paramKey, setParamKey] = useState('freeChlorine');
  const [current, setCurrent] = useState('');
  const [target, setTarget] = useState('');

  const parameter = PARAMETERS[paramKey];

  // Prefill target with the middle of the ideal range when the parameter
  // changes and the user hasn't typed a target.
  const suggestedTarget = midpoint(parameter.ideal);

  // DERIVED: compute the dose from current inputs. Recomputed every render.
  const currentNum = current === '' ? null : Number(current);
  const targetNum = target === '' ? Number(suggestedTarget) : Number(target);
  const result = calculateDose(parameter, currentNum, targetNum, volumeGallons);

  return (
    <div className="card">
      <h2>Dosing Calculator</h2>
      <p className="muted">
        Pool volume: <strong>{volumeGallons.toLocaleString()} gal</strong>{' '}
        (change in Settings)
      </p>

      <div className="field">
        <label htmlFor="param">Parameter</label>
        <select
          id="param"
          value={paramKey}
          onChange={(e) => {
            setParamKey(e.target.value);
            setTarget(''); // reset target so the new suggestion applies
          }}
        >
          {PARAMETER_LIST.filter((p) => p.raiseChemical || p.lowerChemical).map(
            (p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            )
          )}
        </select>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="current">Current reading ({parameter.unit || '—'})</label>
          <input
            id="current"
            type="number"
            step="any"
            value={current}
            placeholder="e.g. 0"
            onChange={(e) => setCurrent(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="target">
            Target ({parameter.unit || '—'})
          </label>
          <input
            id="target"
            type="number"
            step="any"
            value={target}
            placeholder={`ideal ~${suggestedTarget}`}
            onChange={(e) => setTarget(e.target.value)}
          />
          <span className="hint">
            Ideal: {parameter.ideal.min}–{parameter.ideal.max}
          </span>
        </div>
      </div>

      {/* Conditional rendering: the result block only shows when we have input */}
      {current !== '' && (
        <div className={`result result-${result.action}`}>
          <p className="result-msg">{result.message}</p>
          {result.approximate && (
            <p className="warn-note">
              This parameter is approximate and easy to overshoot — add a small
              amount, run the pump, and retest before adding more.
            </p>
          )}
        </div>
      )}

      <p className="disclaimer">
        Estimate only. Always verify against the product label before adding,
        and pre-dissolve granular chemicals — never let them rest on a vinyl
        liner.
      </p>
    </div>
  );
}

// Helper: midpoint of an ideal range, for the suggested target.
function midpoint(ideal) {
  return Math.round(((ideal.min + ideal.max) / 2) * 10) / 10;
}
