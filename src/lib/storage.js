// storage.js
// -----------------------------------------------------------------------------
// THE DATA SEAM. Every read/write of test data goes through these functions.
// Today they use localStorage. When you migrate to Supabase later, you replace
// the INSIDES of these functions only — the components calling them never change.
//
// This is the single most important architectural idea in the repo: isolate the
// thing most likely to change (where data lives) behind a stable interface.
// -----------------------------------------------------------------------------

const TESTS_KEY = 'pool-tracker:tests';
const SETTINGS_KEY = 'pool-tracker:settings';

// --- Tests --------------------------------------------------------------------

/**
 * Get all saved tests, newest first.
 * @returns {Array}
 */
export function getTests() {
  try {
    const raw = localStorage.getItem(TESTS_KEY);
    const tests = raw ? JSON.parse(raw) : [];
    return tests.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (err) {
    console.error('Failed to read tests from localStorage:', err);
    return [];
  }
}

/**
 * Save a new test. Assigns an id and returns the full updated list.
 * @param {object} test  { date, readings, notes }
 * @returns {Array}
 */
export function saveTest(test) {
  const tests = getTests();
  const withId = {
    id: test.id ?? String(Date.now()),
    date: test.date ?? new Date().toISOString(),
    readings: test.readings ?? {},
    notes: test.notes ?? '',
  };
  const updated = [withId, ...tests];
  persist(TESTS_KEY, updated);
  return updated;
}

/**
 * Delete a test by id. Returns the updated list.
 * @param {string} id
 * @returns {Array}
 */
export function deleteTest(id) {
  const updated = getTests().filter((t) => t.id !== id);
  persist(TESTS_KEY, updated);
  return updated;
}

/**
 * Replace the whole test list (used by CSV import later).
 * @param {Array} tests
 */
export function replaceAllTests(tests) {
  persist(TESTS_KEY, tests);
  return getTests();
}

// --- Settings -----------------------------------------------------------------

/**
 * Get app settings, with sensible defaults.
 * @returns {{poolVolumeGallons:number}}
 */
export function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : { poolVolumeGallons: 25000 };
  } catch (err) {
    console.error('Failed to read settings:', err);
    return { poolVolumeGallons: 25000 };
  }
}

/**
 * Save settings.
 * @param {object} settings
 */
export function saveSettings(settings) {
  persist(SETTINGS_KEY, settings);
  return settings;
}

// --- Internal -----------------------------------------------------------------

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to write ${key}:`, err);
  }
}

// -----------------------------------------------------------------------------
// SUPABASE MIGRATION NOTE (v3):
// Replace the bodies above with Supabase client calls, e.g.:
//
//   export async function getTests() {
//     const { data, error } = await supabase
//       .from('pool_tests').select('*').order('date', { ascending: false });
//     if (error) { console.error(error); return []; }
//     return data;
//   }
//
// Functions become async, so callers add await. That's the only ripple —
// the component tree and the chemistry logic stay untouched.
// -----------------------------------------------------------------------------
