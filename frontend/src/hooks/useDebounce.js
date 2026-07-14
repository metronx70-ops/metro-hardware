import { useEffect, useState } from 'react';

/**
 * Returns a debounced copy of a value. Used to avoid firing a search request
 * on every keystroke.
 */
export default function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
