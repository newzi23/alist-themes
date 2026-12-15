/* 背景图片可选；外部服务失败时保留 CSS 渐变，不影响文件列表。 */
(function () {
  'use strict';
  const root = document.documentElement;
  if (root.dataset.alistCustomTheme === 'ready') return;
  root.dataset.alistCustomTheme = 'ready';
  const options = window.AlistThemeConfig || {};
  const dailyBackgrounds = Array.isArray(options.backgrounds)
    ? options.backgrounds.filter((url) => typeof url === 'string' && url)
    : [];
  let dailyBackground = '';
  if (dailyBackgrounds.length) {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    dailyBackground = dailyBackgrounds[((day % dailyBackgrounds.length) + dailyBackgrounds.length) % dailyBackgrounds.length];
  }
  const background = options.background === undefined
    ? (dailyBackground || 'https://pic.rmb.bdstatic.com/bjh/7569b014a1abafd5481298763300ae1d.png')
    : options.background;
  const darkBackground = options.backgroundDark === undefined
    ? (options.background === false ? false : dailyBackground || (options.background === undefined ? 'https://pic.rmb.bdstatic.com/bjh/ebe942a9de49856f389c65f25a338335.png' : background))
    : options.backgroundDark;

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
  preload(darkBackground, '--alist-bg-dark');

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
