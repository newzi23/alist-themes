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
  const context = {
    URL, console,
    document: {
      currentScript: { src: 'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@abc123/themes/custom/load.js' },
      documentElement: root,
      readyState: options.readyState || 'complete',
      getElementById: id => nodes.find(n => n.id === id) || null,
      createElement: tag => ({ tag }),
      head: { appendChild: node => nodes.push(node) },
    },
    window: { AlistThemeConfig: options.config, addEventListener: (name, callback) => { events[name] = callback; } },
    Image: class { constructor() { images.push(this); } },
    setTimeout: fn => { const id = timers.size + 1; timers.set(id, fn); return id; },
    clearTimeout: id => timers.delete(id),
  };
  vm.createContext(context);
  return { context, nodes, properties, events, timers, images, root };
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

test('没有加载遮罩时也能运行，背景成功后才更新 CSS', () => {
  const f = fixture();
  vm.runInContext(theme, f.context);
  assert.equal(f.properties['--alist-bg'], undefined);
  f.images[0].onload();
  assert.equal(f.properties['--alist-bg'], 'url("https://pic.rmb.bdstatic.com/bjh/7569b014a1abafd5481298763300ae1d.png")');
  f.images[1].onload();
  assert.equal(f.properties['--alist-bg-dark'], 'url("https://pic.rmb.bdstatic.com/bjh/ebe942a9de49856f389c65f25a338335.png")');
  assert.equal(f.timers.size, 0);
  vm.runInContext(theme, f.context);
  assert.equal(f.images.length, 2);
});

test('关闭背景不产生外部图片请求', () => {
  const f = fixture({ config: { background: false } });
  vm.runInContext(theme, f.context);
  assert.equal(f.images.length, 0);
  assert.equal(f.root.dataset.alistCustomTheme, 'ready');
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
