// parameters.js
// -----------------------------------------------------------------------------
// Config-as-data. Every pool parameter the app knows about is described here.
// The UI reads from this; nothing about ranges or dose rates is hardcoded in
// components. To add a parameter, add an entry here and the dashboard, history
// table, and calculator all pick it up.
//
// Think of this as a dimension table: one row per parameter, with attributes.
// -----------------------------------------------------------------------------

// Dose rates are expressed per 10,000 gallons for readability, then scaled to
// the pool's actual volume in chemistry.js.
//
// `raiseChemical` describes how to INCREASE a reading:
//   - chemical:   product name shown to the user
//   - amountPer10k: how much of the product (in the given `unit`)...
//   - ppmPer10k:  ...raises the reading by this many ppm, per 10k gallons
//   - unit:       'oz' or 'lb'
//   - cupsPerUnit: approximate cups per lb or per oz for scoop-based dosing
//
// `lowerChemical` (optional) describes how to DECREASE a reading. Several are
// left null on purpose as a learning TODO — see DosingCalculator.jsx.

export const PARAMETERS = {
  freeChlorine: {
    key: 'freeChlorine',
    label: 'Free Chlorine',
    short: 'FC',
    unit: 'ppm',
    ideal: { min: 1, max: 4 },
    // Chlor Brite (cal-hypo ~65% available). Routine rate ~3 oz/10k ~= 0.9 ppm.
    // Using the label's approximation: 11 oz/10k raises ~6.8 ppm.
    raiseChemical: {
      chemical: 'Chlor Brite (cal-hypo)',
      amountPer10k: 11,
      ppmPer10k: 6.8,
      unit: 'oz',
      cupsPerUnit: 1 / 8, // ~8 oz per cup
    },
    lowerChemical: null, // chlorine lowers on its own via sunlight/use
  },

  pH: {
    key: 'pH',
    label: 'pH',
    short: 'pH',
    unit: '',
    ideal: { min: 7.4, max: 7.6 },
    // pH is non-linear and buffered by alkalinity, so we treat dosing as
    // "small nudge" guidance rather than precise math. See chemistry.js note.
    raiseChemical: {
      chemical: 'Soda ash (pH Up)',
      amountPer10k: 6, // ~6 oz/10k for a modest bump; retest before repeating
      ppmPer10k: 0.2,  // "ppm" here is pH units — an approximation
      unit: 'oz',
      cupsPerUnit: 1 / 8,
    },
    lowerChemical: {
      chemical: 'Dry acid (pH Down)',
      amountPer10k: 6,
      ppmPer10k: 0.2,
      unit: 'oz',
      cupsPerUnit: 1 / 8,
    },
    approximate: true, // flag: show extra "nudge & retest" caution in UI
  },

  totalAlkalinity: {
    key: 'totalAlkalinity',
    label: 'Total Alkalinity',
    short: 'TA',
    unit: 'ppm',
    ideal: { min: 80, max: 120 },
    // Industry rule of thumb: ~1.5 lb baking soda per 10,000 gal raises TA
    // ~10 ppm. Calibrated against this pool: 6 lb in 25k moved TA ~40->80
    // (~40 ppm), i.e. ~0.6 lb/10k per 10 ppm. We use the conservative
    // published rate here and note real results run a bit lower.
    raiseChemical: {
      chemical: 'Baking soda / Alkalinity Up',
      amountPer10k: 0.9, // calibrated toward observed ~6 lb for 40 ppm @ 25k
      ppmPer10k: 10,
      unit: 'lb',
      cupsPerUnit: 2, // ~0.5 lb per cup -> 2 cups per lb
    },
    lowerChemical: null, // lowering TA uses acid + aeration; out of v1 scope
  },

  cyanuricAcid: {
    key: 'cyanuricAcid',
    label: 'Cyanuric Acid (Stabilizer)',
    short: 'CYA',
    unit: 'ppm',
    ideal: { min: 30, max: 50 },
    // Rule of thumb: ~13 oz stabilizer per 10k raises CYA ~10 ppm (not 5).
    // Calibrated against this pool: ~6 lb (96 oz) in 25k targeted ~30 ppm,
    // i.e. ~12.8 oz/10k per 10 ppm. Using 13 oz/10k per 10 ppm.
    raiseChemical: {
      chemical: 'Stabilizer / Conditioner',
      amountPer10k: 13,
      ppmPer10k: 10,
      unit: 'oz',
      cupsPerUnit: 1 / 6.4, // ~0.8 lb/cup -> ~12.8 oz/cup
    },
    lowerChemical: null, // only way down is dilution (drain + refill)
  },

  calciumHardness: {
    key: 'calciumHardness',
    label: 'Calcium Hardness',
    short: 'CH',
    unit: 'ppm',
    ideal: { min: 200, max: 400 },
    // Rule of thumb: ~1.25 lb calcium chloride per 10k raises CH ~10 ppm.
    raiseChemical: {
      chemical: 'Calcium Hardness Increaser',
      amountPer10k: 1.25,
      ppmPer10k: 10,
      unit: 'lb',
      cupsPerUnit: 1.5, // approx
    },
    lowerChemical: null, // dilution only
  },

  totalChlorine: {
    key: 'totalChlorine',
    label: 'Total Chlorine',
    short: 'TC',
    unit: 'ppm',
    ideal: { min: 1, max: 4 },
    // Total chlorine should equal free chlorine. A gap (TC > FC) means
    // chloramines. There's no "dose" for TC directly — you shock to burn
    // chloramines off — so no raiseChemical here; it's a diagnostic reading.
    raiseChemical: null,
    lowerChemical: null,
    diagnostic: true,
  },
};

// Convenience: ordered list for rendering.
export const PARAMETER_LIST = Object.values(PARAMETERS);

// Default pool volume (user-editable in Settings).
export const DEFAULT_VOLUME_GALLONS = 25000;
