/* 背景图片可选；外部服务失败时保留 CSS 渐变，不影响文件列表。 */
(function () {
  'use strict';
  const root = document.documentElement;
  if (root.dataset.alistCustomTheme === 'ready') return;
  root.dataset.alistCustomTheme = 'ready';
  const options = window.AlistThemeConfig || {};
  const background = options.background === undefined
    ? 'https://api.rls.ovh/adaptive'
    : options.background;

  if (background) {
    const image = new Image();
    const timer = setTimeout(() => {
      image.onload = image.onerror = null;
    }, 15000);
    image.onload = () => {
      clearTimeout(timer);
      // JSON.stringify 转义引号与换行，避免配置值破坏 CSS url()。
      const value = 'url(' + JSON.stringify(String(background)) + ')';
      root.style.setProperty('--alist-bg', value);
      root.style.setProperty('--alist-bg-dark', value);
      image.onload = image.onerror = null;
    };
    image.onerror = () => {
      clearTimeout(timer);
      image.onload = image.onerror = null;
      console.warn('[alist-themes] 背景图片加载失败，继续使用渐变背景。');
    };
    image.src = background;
  }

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
