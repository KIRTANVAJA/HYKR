// HYKR - Custom Local Storage Hook
import { useState, useEffect } from 'react';

export function useLocalStorage(key, defaultValue) {
  const [state, setState] = useState(() => {
    try {
      const stored = localStorage.getItem(`hykr_react_${key}`);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch (error) {
      console.warn(`Error reading key "hykr_react_${key}" from localStorage:`, error);
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(`hykr_react_${key}`, JSON.stringify(state));
    } catch (error) {
      console.warn(`Error saving key "hykr_react_${key}" to localStorage:`, error);
    }
  }, [key, state]);

  return [state, setState];
}
