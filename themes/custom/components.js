/* 安稳教程的配套内容：真实 DOM 初始化，不使用 HTML 字符串执行脚本。
 * https://anwen-anyi.github.io/index/05-head.html
 * https://anwen-anyi.github.io/index/06-body.html
 */
(function () {
  'use strict';
  const root = document.documentElement;
  const options = window.AlistThemeConfig || {};
  const tasks = new Map();
  function element(tag, attributes, text) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attributes || {})) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function resource(url, css) {
    if (tasks.has(url)) return tasks.get(url);
    const task = new Promise((resolve, reject) => {
      const node = element(css ? 'link' : 'script', css ? { rel: 'stylesheet', href: url } : { src: url });
      const timer = setTimeout(() => reject(new Error('资源超时：' + url)), 15000);
      node.onload = () => { clearTimeout(timer); resolve(); };
      node.onerror = () => { clearTimeout(timer); reject(new Error('资源失败：' + url)); };
      document.head.appendChild(node);
    });
    tasks.set(url, task);
    return task;
  }
  const report = error => console.warn('[alist-themes]', error);
  function safeLink(url) {
    try { const parsed = new URL(url, location.href); return ['https:', 'http:', 'mailto:'].includes(parsed.protocol) ? parsed.href : null; }
    catch { return null; }
  }
  async function mount() {
    if (document.getElementById('alist-theme-content')) return;
    const content = element('section', { id: 'alist-theme-content' });
    // 放在应用根节点外，不依赖 SPA 首屏元素或无限轮询。
    document.body.appendChild(content);
    if (options.font !== false) {
      resource('https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.1.0/lxgwwenkai-regular.css', true)
        .then(() => { root.dataset.alistThemeFont = 'true'; }).catch(report);
    }
    if (options.loading !== false) {
      const loading = element('div', { id: 'alist-theme-loading', 'aria-hidden': 'true' });
      const wave = element('div', { class: 'wave' });
      for (let i = 0; i < 8; i++) wave.appendChild(element('span'));
      loading.appendChild(wave);
      loading.appendChild(element('div', {}, 'Loading…'));
      content.appendChild(loading);
      setTimeout(() => { loading.style.opacity = '0'; setTimeout(() => loading.remove(), 300); }, 1500);
    }
    if (options.footer !== false) {
      const footer = element('footer', { id: 'alist-theme-footer' });
      const quote = element('p', {}, '人生最大的遗憾，是在最无能为力的时候遇到想要保护一生的人。');
      footer.appendChild(quote);
      const nav = element('nav', { 'aria-label': '站点链接' });
      const links = Array.isArray(options.links) ? options.links : [];
      for (const link of [...links, { title: '管理', url: '/@manage' }, { title: 'OpenList', url: 'https://github.com/OpenListTeam/OpenList' }]) {
        const href = safeLink(link.url);
        if (href) nav.appendChild(element('a', { href, target: '_blank', rel: 'noopener noreferrer' }, String(link.title || '链接')));
      }
      footer.appendChild(nav);
      content.appendChild(footer);
      root.dataset.alistThemeFooter = 'true';
      if (options.hitokoto !== false) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        fetch('https://v1.hitokoto.cn/', { signal: controller.signal })
          .then(response => { if (!response.ok) throw new Error('一言 HTTP ' + response.status); return response.json(); })
          .then(data => { if (data.hitokoto) quote.textContent = data.hitokoto; })
          .catch(report).finally(() => clearTimeout(timer));
      }
      if (options.counter !== false) {
        const stats = element('p', { class: 'alist-theme-stats' });
        for (const [id, label] of [['page_pv', '本页访问'], ['site_pv', '本站访问'], ['site_uv', '本站访客']]) {
          const container = element('span', { id: 'busuanzi_container_' + id });
          container.appendChild(element('span', {}, label + ' '));
          container.appendChild(element('span', { id: 'busuanzi_value_' + id }, '—'));
          stats.appendChild(container);
          stats.appendChild(document.createTextNode('　'));
        }
        footer.appendChild(stats);
        resource('https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js').catch(report);
      }
    }
    const music = options.music;
    if (music && (music.auto || (music.id && music.server) || (Array.isArray(music.audio) && music.audio.length))) {
      (async () => {
        await resource('https://cdn.jsdelivr.net/npm/aplayer@1.10.1/dist/APlayer.min.css', true);
        if (!window.APlayer) await resource('https://cdn.jsdelivr.net/npm/aplayer@1.10.1/dist/APlayer.min.js');
        if (Array.isArray(music.audio)) {
          const player = element('div', { id: 'alist-theme-player' });
          content.appendChild(player);
          new window.APlayer({ container: player, fixed: true, autoplay: false, audio: music.audio });
        } else {
          const player = element('meting-js', { fixed: 'true', autoplay: 'false', theme: '#409EFF', 'list-folded': 'true' });
          if (music.auto) player.setAttribute('auto', music.auto);
          else for (const [name, value] of Object.entries({ server: music.server, type: music.type || 'playlist', id: music.id })) player.setAttribute(name, value);
          if (music.api) player.setAttribute('api', music.api);
          content.appendChild(player);
          if (!customElements.get('meting-js')) await resource('https://cdn.jsdelivr.net/npm/meting2@0.0.1/js/Meting.min.js');
        }
      })().catch(report);
    }
    const comments = options.comments;
    if (comments && comments.appId && comments.appKey) {
      (async () => {
        const container = element('div', { id: 'alist-theme-comments', class: 'newValine' });
        content.appendChild(container);
        if (!window.Valine) await resource('https://cdn.jsdelivr.net/npm/valine@1.5.1/dist/Valine.min.js');
        new window.Valine({ ...comments, el: '#alist-theme-comments', avatar: comments.avatar || 'wavatar', placeholder: comments.placeholder || '欢迎留言～' });
      })().catch(report);
    }
    if (options.live2d !== false) {
      const model = options.live2d || {};
      const base = 'https://cdn.jsdelivr.net/gh/nova1751/live2d-api@widget-2.10.0/';
      const url = safeLink(model.script || base + 'jsdelivr/sequential/autoload.min.js');
      const css = safeLink(model.css || base + 'css/left.min.css');
      // 旧版模型入口不加载定位 CSS；只引入一份左侧样式与一套模型。
      if (url && css) resource(css, true).then(() => resource(url)).catch(report);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount().catch(report), { once: true });
  else mount().catch(report);
})();
