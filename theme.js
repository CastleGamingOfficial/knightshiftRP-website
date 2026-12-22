(() => {
  const key = 'knightshift-theme';
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let savedTheme;
  try {
    savedTheme = localStorage.getItem(key);
  } catch (error) {
    console.warn('Unable to read the saved theme preference.', error);
  }

  const initialTheme = savedTheme === 'dark' || savedTheme === 'light'
    ? savedTheme
    : preference.matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = initialTheme;

  document.addEventListener('DOMContentLoaded', () => {
    const controls = document.querySelector('header > div:nth-child(2) > div');
    const menuButton = document.getElementById('menu-btn');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'theme-toggle';
    toggle.setAttribute('aria-label', 'Dark mode');

    function render() {
      const dark = document.documentElement.dataset.theme === 'dark';
      toggle.textContent = dark ? '☀' : '☾';
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }

    toggle.addEventListener('click', () => {
      const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      savedTheme = theme;
      try {
        localStorage.setItem(key, theme);
      } catch (error) {
        console.warn('Unable to save the theme preference.', error);
      }
      render();
    });

    preference.addEventListener('change', (event) => {
      if (savedTheme !== 'dark' && savedTheme !== 'light') {
        document.documentElement.dataset.theme = event.matches ? 'dark' : 'light';
        render();
      }
    });
    window.addEventListener('storage', (event) => {
      if (event.key === key) {
        savedTheme = event.newValue;
        document.documentElement.dataset.theme = savedTheme === 'dark' || savedTheme === 'light'
          ? savedTheme
          : preference.matches ? 'dark' : 'light';
        render();
      }
    });
    controls.insertBefore(toggle, menuButton);
    render();
  });
})();
