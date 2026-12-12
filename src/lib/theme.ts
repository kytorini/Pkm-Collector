/**
 * Light, dark, or whatever the phone is set to.
 *
 * The choice is kept per device (a phone in a dark bedroom and a laptop on a
 * desk can want different things), so it is not synced. "System" follows the
 * OS live: switching iOS to dark at sunset turns the app with it.
 */
export type ThemeChoice = 'light' | 'dark' | 'system'

const KEY = 'pkm-collector:theme'
const COLORS = { light: '#f4f5f8', dark: '#0e1016' }
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: light)') : null

export function loadTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch {
    /* private mode */
  }
  return 'system'
}

function resolve(choice: ThemeChoice): 'light' | 'dark' {
  if (choice !== 'system') return choice
  return media?.matches ? 'light' : 'dark'
}

function apply(choice: ThemeChoice): void {
  const theme = resolve(choice)
  document.documentElement.dataset.theme = theme
  // The browser chrome and iOS status bar area follow the page.
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[theme])
}

export function saveTheme(choice: ThemeChoice): void {
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    /* private mode */
  }
  apply(choice)
}

/** Call once at start-up: applies the saved choice and follows the OS after. */
export function initTheme(): void {
  apply(loadTheme())
  media?.addEventListener('change', () => {
    if (loadTheme() === 'system') apply('system')
  })
}
