/* OpenList / AList 主题入口：通过真实 DOM 节点加载资源。 */
(function () {
  'use strict';
  const entry = document.currentScript;
  if (!entry || !entry.src || document.getElementById('alist-custom-style')) return;
  // 继承入口的版本号：使用 @提交号 时，CSS 和脚本也固定到同一版本。
  const base = new URL('./', entry.src);
  const style = document.createElement('link');
  style.id = 'alist-custom-style';
  style.rel = 'stylesheet';
  style.href = new URL('style.css', base).href;
  style.onerror = () => console.error('[alist-themes] 样式加载失败：', style.href);
  document.head.appendChild(style);

  const script = document.createElement('script');
  script.id = 'alist-custom-script';
  script.src = new URL('script.js', base).href;
  script.async = false;
  script.onload = () => {
    const components = document.createElement('script');
    components.id = 'alist-custom-components';
    components.src = new URL('components.js', base).href;
    components.onerror = () => console.error('[alist-themes] 组件加载失败：', components.src);
    document.head.appendChild(components);
  };
  script.onerror = () => console.error('[alist-themes] 脚本加载失败：', script.src);
  document.head.appendChild(script);
})();
