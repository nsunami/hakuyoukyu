const THEME_KEY = 'hakuyoukyu:theme';

const read = (): 'paper' | 'night' => {
  try {
    return localStorage.getItem(THEME_KEY) === 'night' ? 'night' : 'paper';
  } catch {
    return 'paper';
  }
};

const apply = (theme: 'paper' | 'night') => {
  document.documentElement.dataset.theme = theme;
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    button.setAttribute('aria-pressed', String(theme === 'night'));
  }
};

apply(read());

document.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest('[data-theme-toggle]');
  if (!button) return;
  const next = document.documentElement.dataset.theme === 'night' ? 'paper' : 'night';
  apply(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {}
});
