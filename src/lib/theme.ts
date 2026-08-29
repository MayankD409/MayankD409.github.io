// The theme is one attribute on <html> and one localStorage key. The pre-paint
// script in Head.astro reads the key before anything renders, so there's no
// flash; the toggle writes it. Both use the constants here.

export const THEME_KEY = 'theme'

export type Theme = 'dark' | 'light'

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Private mode or storage blocked. The page is themed either way; it just
    // won't remember next time.
  }
}
