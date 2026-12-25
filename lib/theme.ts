/**
 * Theme preference: 'system' follows the device, 'light' and 'dark' are fixed.
 * The choice lives in localStorage and is applied as the `dark` class on <html>
 * (Tailwind's dark variant and the shadcn tokens both key off that class).
 */
export type ThemeChoice = 'system' | 'light' | 'dark'

export const THEME_KEY = 'pact-theme'
export const THEME_EVENT = 'pact-theme-change'

/** Browser-bar colours that match each theme's page background. */
export const THEME_COLORS = { light: '#f7f6fb', dark: '#09090b' } as const

/**
 * Runs in <head> before the first paint, so the page never flashes the wrong
 * theme. It also follows the device live while the choice is 'system'.
 * Kept as a plain string: it must not depend on any bundled code.
 */
export const themeInitScript = `(function(){
  var k='${THEME_KEY}', m=window.matchMedia('(prefers-color-scheme: dark)');
  function apply(o){
    var c=null; if(typeof o==='string'){c=o}else{try{c=localStorage.getItem(k)}catch(e){}}
    var d=c==='dark'||(c!=='light'&&m.matches);
    var r=document.documentElement;
    r.classList.toggle('dark',d);
    // 'only light' stops phone browsers with forced dark mode (Samsung Internet,
    // Chrome's auto dark theme) from re-darkening the page after Light is chosen.
    r.style.colorScheme=d?'dark':'only light';
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',d?'${THEME_COLORS.dark}':'${THEME_COLORS.light}');
  }
  apply();
  window.__pactApplyTheme=apply;
  if(m.addEventListener)m.addEventListener('change',function(){apply()});
  // Next adds the theme-color meta after this script runs, so sync it once more.
  document.addEventListener('DOMContentLoaded',function(){apply()});
})();`

export function readThemeChoice(): ThemeChoice {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    return 'system'
  }
}

export function setThemeChoice(choice: ThemeChoice) {
  try {
    if (choice === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, choice)
  } catch {
    // Storage blocked (private mode etc.): the theme still applies for this page.
  }
  const apply = (window as unknown as { __pactApplyTheme?: (choice: string) => void }).__pactApplyTheme
  apply?.(choice)
  window.dispatchEvent(new Event(THEME_EVENT))
}
