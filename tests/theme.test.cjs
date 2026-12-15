const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const loader = readFileSync(new URL('../themes/custom/load.js', `file://${__filename}`), 'utf8');
const theme = readFileSync(new URL('../themes/custom/script.js', `file://${__filename}`), 'utf8');

function fixture(options = {}) {
  const nodes = [];
  const properties = {};
  const events = {};
  const timers = new Map();
  const images = [];
  const root = { dataset: {}, style: { setProperty: (k, v) => { properties[k] = v; } } };
  const location = { pathname: options.pathname || '/' };
  const history = {
    pushState() { return 'push'; },
    replaceState() { return 'replace'; },
  };
  const context = {
    URL, Date, console,
    document: {
      currentScript: { src: 'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@abc123/themes/custom/load.js' },
      documentElement: root,
      readyState: options.readyState || 'complete',
      getElementById: id => nodes.find(n => n.id === id) || null,
      createElement: tag => ({ tag }),
      head: { appendChild: node => nodes.push(node) },
    },
    window: { AlistThemeConfig: options.config, location, history, addEventListener: (name, callback) => { events[name] = callback; } },
    Image: class { constructor() { images.push(this); } },
    setTimeout: fn => { const id = timers.size + 1; timers.set(id, fn); return id; },
    clearTimeout: id => timers.delete(id),
  };
  vm.createContext(context);
  return { context, nodes, properties, events, timers, images, root, location, history };
}

test('入口固定资源版本，且重复执行不会重复加载', () => {
  const f = fixture();
  vm.runInContext(loader, f.context);
  vm.runInContext(loader, f.context);
  assert.equal(f.nodes.length, 2);
  assert.equal(f.nodes[0].href, 'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@abc123/themes/custom/style.css');
  assert.equal(f.nodes[1].src, 'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@abc123/themes/custom/script.js');
  assert.equal(f.nodes[1].async, false);
  f.nodes[1].onload();
  assert.equal(f.nodes[2].src, 'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@abc123/themes/custom/components.js');
});

test('默认背景按日期轮换，浅色和深色共用一次图片请求', () => {
  const f = fixture();
  vm.runInContext(theme, f.context);
  assert.equal(f.properties['--alist-bg'], undefined);
  assert.equal(f.images.length, 1);
  assert.match(f.images[0].src, /\/themes\/custom\/backgrounds\/[a-z-]+\.webp$/);
  f.images[0].onload();
  assert.equal(f.properties['--alist-bg'], `url(${JSON.stringify(f.images[0].src)})`);
  assert.equal(f.properties['--alist-bg-dark'], 'var(--alist-bg)');
  assert.equal(f.timers.size, 0);
  vm.runInContext(theme, f.context);
  assert.equal(f.images.length, 1);
});

test('自定义 backgrounds 使用本地日期选择，background 固定图优先', () => {
  const backgrounds = ['https://img.example/one.webp', 'https://img.example/two.webp'];
  const day = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86400000);
  const expected = backgrounds[day % backgrounds.length];
  const daily = fixture({ config: { backgrounds } });
  vm.runInContext(theme, daily.context);
  assert.equal(daily.images.length, 1);
  assert.equal(daily.images[0].src, expected);

  const fixed = fixture({ config: { backgrounds, background: 'https://img.example/fixed.webp' } });
  vm.runInContext(theme, fixed.context);
  assert.equal(fixed.images.length, 1);
  assert.equal(fixed.images[0].src, 'https://img.example/fixed.webp');
});

test('关闭背景不产生外部图片请求', () => {
  const f = fixture({ config: { background: false } });
  vm.runInContext(theme, f.context);
  assert.equal(f.images.length, 0);
  assert.equal(f.root.dataset.alistCustomTheme, 'ready');
});

test('样式范围只标记文件浏览页，并跟随 SPA 路由更新', () => {
  const f = fixture();
  vm.runInContext(theme, f.context);
  assert.equal(f.root.dataset.alistThemePage, 'browse');
  f.location.pathname = '/@manage';
  f.history.pushState({}, '', '/@manage');
  assert.equal(f.root.dataset.alistThemePage, 'system');
  f.location.pathname = '/';
  f.events.popstate();
  assert.equal(f.root.dataset.alistThemePage, 'browse');

  const login = fixture({ pathname: '/@login' });
  vm.runInContext(theme, login.context);
  assert.equal(login.root.dataset.alistThemePage, 'system');
});

test('图片失败和超时保持渐变', () => {
  for (const failure of ['error', 'timeout']) {
    const f = fixture();
    vm.runInContext(theme, f.context);
    if (failure === 'error') f.images[0].onerror();
    else [...f.timers.values()][0]();
    assert.equal(f.properties['--alist-bg'], undefined);
    assert.equal(f.images[0].onload, null);
  }
});

test('兼容 load 前后执行，并移除已有遮罩', () => {
  for (const readyState of ['loading', 'complete']) {
    const f = fixture({ readyState, config: { background: false } });
    let removed = false;
    const screen = { id: 'loading-screen', style: {}, remove: () => { removed = true; } };
    f.nodes.push(screen);
    vm.runInContext(theme, f.context);
    if (readyState === 'loading') f.events.load();
    assert.equal(screen.style.opacity, '0');
    [...f.timers.values()][0]();
    assert.equal(removed, true);
  }
});
