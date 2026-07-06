// useLocalStorage.js
// -----------------------------------------------------------------------------
// Your first CUSTOM HOOK. A hook is just a function that uses other hooks
// (useState, useEffect) and follows the "use" naming convention.
//
// useState gives a component memory that resets on refresh. This wraps it so
// the value is ALSO written to localStorage and read back on load — so it
// survives a page reload.
//
// Returns [value, setValue] — the exact same shape as useState — so it's a
// drop-in replacement wherever you'd want persistence.
// -----------------------------------------------------------------------------

import { useState, useEffect } from 'react';

export function useLocalStorage(key, initialValue) {
  // Lazy initializer: this function runs only on first render. We try to read
  // an existing value from localStorage before falling back to initialValue.
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch (err) {
      console.error(`useLocalStorage read failed for "${key}":`, err);
      return initialValue;
    }
  });

  // Whenever `value` (or `key`) changes, write it back to localStorage.
  // useEffect = "run this after render, when the dependency array changes."
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error(`useLocalStorage write failed for "${key}":`, err);
    }
  }, [key, value]);

  return [value, setValue];
}
