// chemistry.js
// -----------------------------------------------------------------------------
// PURE LOGIC. No React, no DOM, no localStorage. Just functions: numbers and
// config in, numbers and objects out. This is the most testable, most reusable
// part of the app — and the best place to start reading the code.
//
// If you know DAX: treat each function like a measure. Same inputs -> same
// output, every time, with no side effects.
// -----------------------------------------------------------------------------

/**
 * Is a reading within its ideal range?
 * @param {number} value   the measured reading
 * @param {{min:number,max:number}} ideal
 * @returns {'low'|'ok'|'high'|'unknown'}
 */
export function checkRange(value, ideal) {
  if (value === null || value === undefined || Number.isNaN(value)) return 'unknown';
  if (value < ideal.min) return 'low';
  if (value > ideal.max) return 'high';
  return 'ok';
}

/**
 * Scale a per-10k-gallon rate to the actual pool volume.
 * @param {number} amountPer10k
 * @param {number} volumeGallons
 * @returns {number}
 */
export function scaleToVolume(amountPer10k, volumeGallons) {
  return amountPer10k * (volumeGallons / 10000);
}

/**
 * Calculate how much chemical to add to move a reading from current -> target.
 *
 * Returns an object describing the dose, or a "no action" result if the reading
 * is already at/above target or the parameter can't be dosed.
 *
 * @param {object} parameter  one entry from parameters.js
 * @param {number} current    current reading
 * @param {number} target     desired reading
 * @param {number} volumeGallons
 * @returns {{
 *   action: 'raise'|'lower'|'none',
 *   chemical: string|null,
 *   amount: number|null,     // in the chemical's unit (oz or lb)
 *   unit: string|null,
 *   cups: number|null,       // approximate cups
 *   message: string,
 *   approximate: boolean
 * }}
 */
export function calculateDose(parameter, current, target, volumeGallons) {
  const approximate = Boolean(parameter.approximate);

  // Guard: need real numbers.
  if ([current, target, volumeGallons].some((n) => n === null || Number.isNaN(n))) {
    return noAction('Enter current reading, target, and pool volume.');
  }

  const delta = target - current;

  // Already there (within a small tolerance).
  if (Math.abs(delta) < 1e-6) {
    return noAction('Already at target — no dose needed.');
  }

  // Need to RAISE the reading.
  if (delta > 0) {
    const spec = parameter.raiseChemical;
    if (!spec) {
      return noAction(
        `${parameter.label} can't be raised with a single dose in this app.`
      );
    }
    return doseFromSpec(spec, delta, volumeGallons, 'raise', approximate);
  }

  // Need to LOWER the reading.
  const spec = parameter.lowerChemical;
  if (!spec) {
    // Many parameters can only be lowered by dilution (drain + refill).
    return noAction(
      `${parameter.label} is above target. Lowering it usually means partial ` +
        `drain + refill (dilution) rather than a chemical dose.`
    );
  }
  return doseFromSpec(spec, Math.abs(delta), volumeGallons, 'lower', approximate);
}

/**
 * Turn a dose spec + the ppm gap into an actual amount.
 * Internal helper.
 */
function doseFromSpec(spec, ppmDelta, volumeGallons, action, approximate) {
  // How many "rate units" of change do we need?
  // e.g. if 11 oz raises 6.8 ppm, and we need 3.4 ppm, that's 0.5 doses.
  const doseMultiples = ppmDelta / spec.ppmPer10k;

  // Amount at 10k gallons, scaled to actual volume.
  const amountPer10k = spec.amountPer10k * doseMultiples;
  const amount = scaleToVolume(amountPer10k, volumeGallons);

  const cups = amount * spec.cupsPerUnit;

  return {
    action,
    chemical: spec.chemical,
    amount: round(amount, 1),
    unit: spec.unit,
    cups: round(cups, 2),
    message: `${action === 'raise' ? 'Add' : 'Add'} ~${round(amount, 1)} ${spec.unit} ` +
      `(~${round(cups, 2)} cups) of ${spec.chemical}.`,
    approximate,
  };
}

function noAction(message) {
  return {
    action: 'none',
    chemical: null,
    amount: null,
    unit: null,
    cups: null,
    message,
    approximate: false,
  };
}

/**
 * Round to n decimal places.
 */
export function round(n, places = 1) {
  const f = 10 ** places;
  return Math.round(n * f) / f;
}

/**
 * Estimate a daily chlorine burn rate (ppm lost per day) from two dated
 * readings. Positive result = ppm lost per day.
 *
 * @param {{date:string, fc:number}} earlier
 * @param {{date:string, fc:number}} later
 * @returns {number|null}  ppm/day, or null if inputs are unusable
 */
export function estimateBurnRate(earlier, later) {
  if (!earlier || !later) return null;
  const t1 = new Date(earlier.date).getTime();
  const t2 = new Date(later.date).getTime();
  const days = (t2 - t1) / (1000 * 60 * 60 * 24);
  if (days <= 0) return null;
  if ([earlier.fc, later.fc].some((n) => n === null || Number.isNaN(n))) return null;
  const lost = earlier.fc - later.fc; // positive when FC dropped
  return round(lost / days, 2);
}

/**
 * Project how many days until free chlorine hits zero, given a burn rate.
 * Higher CYA slows burn, so we apply a simple protection factor: every 10 ppm
 * of CYA above 30 slows the effective burn by ~15% (rough, tunable heuristic —
 * NOT lab-grade; the UI must say so).
 *
 * @param {number} currentFC   current free chlorine, ppm
 * @param {number} cya         current cyanuric acid, ppm
 * @param {number} burnRate    baseline ppm lost per day (from estimateBurnRate)
 * @returns {{daysToZero:number|null, effectiveBurn:number, message:string}}
 */
export function projectChlorine(currentFC, cya, burnRate) {
  if (
    currentFC === null || burnRate === null ||
    Number.isNaN(currentFC) || Number.isNaN(burnRate) || burnRate <= 0
  ) {
    return {
      daysToZero: null,
      effectiveBurn: burnRate ?? 0,
      message: 'Need a current FC and a positive burn rate to project.',
    };
  }

  // CYA protection heuristic.
  const cyaVal = cya ?? 0;
  const protectionSteps = Math.max(0, (cyaVal - 30) / 10);
  const protectionFactor = Math.max(0.4, 1 - protectionSteps * 0.15);
  const effectiveBurn = round(burnRate * protectionFactor, 2);

  const daysToZero = round(currentFC / effectiveBurn, 1);

  return {
    daysToZero,
    effectiveBurn,
    message: `At ~${effectiveBurn} ppm/day, FC reaches 0 in ~${daysToZero} days.`,
  };
}

/**
 * Diagnostic: compare free vs total chlorine to estimate chloramines.
 * @returns {{combined:number, flag:boolean, message:string}}
 */
export function chloramineCheck(freeChlorine, totalChlorine) {
  if (
    freeChlorine === null || totalChlorine === null ||
    Number.isNaN(freeChlorine) || Number.isNaN(totalChlorine)
  ) {
    return { combined: null, flag: false, message: 'Need both FC and TC.' };
  }
  const combined = round(totalChlorine - freeChlorine, 1);
  const flag = combined > 0.5;
  return {
    combined,
    flag,
    message: flag
      ? `Combined chlorine ~${combined} ppm (chloramines). Consider shocking.`
      : 'Free and total chlorine match — no significant chloramines.',
  };
}
