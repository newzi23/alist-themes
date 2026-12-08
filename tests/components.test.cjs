const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const source = readFileSync(new URL('../themes/custom/components.js', `file://${__filename}`), 'utf8');
function fixture(config = {}) {
  const all = [];
  const events = {};
  const timers = new Map();
  const make = tag => {
    const node = { tag, children: [], attributes: {}, style: {},
      setAttribute(key, value) { this.attributes[key] = String(value); },
      appendChild(child) { this.children.push(child); return child; },
      remove() { this.removed = true; } };
    all.push(node);
    return node;
  };
  const root = { dataset: {} };
  const document = { documentElement: root, readyState: 'complete', head: make('head'), body: make('body'),
    createElement: make, createTextNode: text => ({ textContent: text }),
    getElementById: id => all.find(n => n.attributes.id === id) || null,
    addEventListener: (event, handler) => { events[event] = handler; } };
  let fetches = 0;
  const context = { document, window: { AlistThemeConfig: { font: false, hitokoto: false, live2d: false, counter: false, ...config } }, URL,
    location: { href: 'https://example.com/' }, console, AbortController,
    fetch: () => { fetches++; throw new Error('测试不应请求网络'); },
    customElements: { get: () => false },
    setTimeout: callback => { const id = timers.size + 1; timers.set(id, callback); return id; },
    clearTimeout: id => timers.delete(id) };
  vm.createContext(context);
  return { context, document, all, root, events, timers, fetches: () => fetches };
}
const settle = () => new Promise(resolve => setImmediate(resolve));
test('默认页脚保留管理入口，不创建未配置的评论和播放器，且去重', async () => {
  const f = fixture();
  vm.runInContext(source, f.context);
  vm.runInContext(source, f.context);
  await settle();
  assert.equal(f.all.filter(n => n.attributes.id === 'alist-theme-content').length, 1);
  assert.equal(f.root.dataset.alistThemeFooter, 'true');
  assert.ok(f.all.some(n => n.tag === 'a' && n.attributes.href === 'https://example.com/@manage'));
  assert.equal(f.all.some(n => n.tag === 'meting-js'), false);
  assert.equal(f.document.getElementById('alist-theme-comments'), null);
  assert.equal(f.fetches(), 0);
});
test('外部功能可以全部关闭，且不隐藏原页脚', async () => {
  const f = fixture({ footer: false, loading: false });
  vm.runInContext(source, f.context);
  await settle();
  assert.equal(f.root.dataset.alistThemeFooter, undefined);
  assert.equal(f.document.head.children.length, 0);
  assert.equal(f.timers.size, 0);
});
test('DOMContentLoaded 前等待 body 就绪，过滤危险链接', async () => {
  const f = fixture({ loading: false, links: [{ title: 'bad', url: 'javascript:alert(1)' }, { title: '博客', url: 'https://example.org/' }] });
  f.document.readyState = 'loading';
  vm.runInContext(source, f.context);
  assert.equal(f.document.body.children.length, 0);
  f.events.DOMContentLoaded();
  await settle();
  assert.equal(f.all.some(n => n.attributes.href === 'javascript:alert(1)'), false);
  assert.ok(f.all.some(n => n.attributes.href === 'https://example.org/'));
});
test('只加载一套指定 Live2D，计数容器先于统计脚本创建', async () => {
  const f = fixture({ live2d: { script: 'https://example.org/model.js' }, counter: true });
  vm.runInContext(source, f.context);
  await settle();
  const css = f.document.head.children.find(n => n.attributes.href && n.attributes.href.includes('css/left.min.css'));
  assert.ok(css);
  css.onload();
  await settle();
  assert.equal(f.document.head.children.filter(n => n.attributes.src === 'https://example.org/model.js').length, 1);
  assert.ok(f.document.getElementById('busuanzi_value_site_pv'));
  assert.ok(f.document.getElementById('busuanzi_container_site_uv'));
});
