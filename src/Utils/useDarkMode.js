// useDarkMode.js
// Small hook that toggles a "dark-mode" class on <body> and remembers the
// user's choice in localStorage.

import { useState, useEffect } from 'react';

const THEME_KEY = 'mallpark_theme';

export default function useDarkMode() {
  const [dark, setDark] = useState(() => localStorage.getItem(THEME_KEY) === 'dark');

  useEffect(() => {
    document.body.classList.toggle('dark-mode', dark);
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  }, [dark]);

  return [dark, setDark];
}
