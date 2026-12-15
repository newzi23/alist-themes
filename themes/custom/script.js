/* 背景图片可选；外部服务失败时保留 CSS 渐变，不影响文件列表。 */
(function () {
  'use strict';
  const root = document.documentElement;
  if (root.dataset.alistCustomTheme === 'ready') return;
  function updatePageScope() {
    const pathname = window.location && window.location.pathname || '/';
    root.dataset.alistThemePage = /^\/@(?:manage|login|install)(?:\/|$)/.test(pathname) ? 'system' : 'browse';
  }
  updatePageScope();
  if (window.history) {
    for (const method of ['pushState', 'replaceState']) {
      const original = window.history[method];
      if (typeof original !== 'function') continue;
      window.history[method] = function () {
        const result = original.apply(this, arguments);
        updatePageScope();
        return result;
      };
    }
    window.addEventListener('popstate', updatePageScope);
  }
  root.dataset.alistCustomTheme = 'ready';
  const options = window.AlistThemeConfig || {};
  const builtInBackgrounds = [
    'darling.webp',
    'anime-wallpaper.webp',
    'anime-code.webp',
    'hello-world.webp',
    'kali-linux.webp',
    'wall.webp'
  ];
  const scriptBase = document.currentScript && document.currentScript.src
    ? new URL('./', document.currentScript.src)
    : new URL('https://cdn.jsdelivr.net/gh/newzi23/alist-themes@main/themes/custom/');
  const configuredBackgrounds = Array.isArray(options.backgrounds)
    ? options.backgrounds.filter((url) => typeof url === 'string' && url)
    : [];
  const dailyBackgrounds = configuredBackgrounds.length
    ? configuredBackgrounds.map((url) => new URL(url, scriptBase).href)
    : builtInBackgrounds.map((name) => new URL('backgrounds/' + name, scriptBase).href);
  let dailyBackground = '';
  if (dailyBackgrounds.length) {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    dailyBackground = dailyBackgrounds[((day % dailyBackgrounds.length) + dailyBackgrounds.length) % dailyBackgrounds.length];
  }
  const background = options.background === undefined ? dailyBackground : options.background;
  const darkBackground = options.background === false
    ? false
    : (options.backgroundDark === undefined
      ? (options.background === undefined ? dailyBackground : background)
      : options.backgroundDark);

  function preload(background, property) {
    if (!background) return;
    const image = new Image();
    const timer = setTimeout(() => {
      image.onload = image.onerror = null;
    }, 15000);
    image.onload = () => {
      clearTimeout(timer);
      // JSON.stringify 转义引号与换行，避免配置值破坏 CSS url()。
      const value = 'url(' + JSON.stringify(String(background)) + ')';
      root.style.setProperty(property, value);
      image.onload = image.onerror = null;
    };
    image.onerror = () => {
      clearTimeout(timer);
      image.onload = image.onerror = null;
      console.warn('[alist-themes] 背景图片加载失败，继续使用渐变背景。');
    };
    image.src = background;
  }
  preload(background, '--alist-bg');
  if (darkBackground === background && background) root.style.setProperty('--alist-bg-dark', 'var(--alist-bg)');
  else preload(darkBackground, '--alist-bg-dark');

  // 兼容旧页面已有的加载遮罩；不创建遮罩，也不假定这些元素存在。
  function dismissLoading() {
    const screen = document.getElementById('loading-screen');
    if (!screen) return;
    screen.style.opacity = '0';
    setTimeout(() => screen.remove(), 500);
  }
  if (document.readyState === 'complete') dismissLoading();
  else window.addEventListener('load', dismissLoading, { once: true });
})();
