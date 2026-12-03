import { useEffect, useState } from 'react';

/**
 * Debounce a fast-changing value before it reaches a data hook.
 * The timer is cleared on every change, so only the last value is committed.
 * Example: useDebouncedValue(search, 300) → updates `search` 300 ms after typing stops.
 */
export const useDebouncedValue = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};
