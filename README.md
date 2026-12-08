# OpenList / AList 自定义主题

原 AList 主题备份的修复版。提供背景图片、图片失败时的渐变背景以及深色模式支持。保留原背景服务 `https://api.rls.ovh/adaptive`，其可用性由第三方决定。

## 使用方法

在 OpenList / AList 后台的【设置 → 自定义 → 自定义头部】中，删除旧的主题 `fetch(...)` 代码，粘贴：

```html
<script defer src="https://cdn.jsdelivr.net/gh/newzi23/alist-themes@main/themes/custom/load.js"></script>
```

保存后刷新前台。不要把整个 README 或 Markdown 的代码围栏粘进后台。`header.html` 是可复制的头部片段，不是供 fetch 后插入的入口。

推荐正式使用时把 `@main` 换成已验证的 Git 提交号。这样三个资源固定到同一版本，也能避开 main 分支的 CDN 缓存；回滚时换回旧提交号即可。入口会自动从同一目录加载 `style.css` 和 `script.js`。

## 自定义背景

在加载入口**之前**添加配置。使用自己的图片 URL：

```html
<script>
window.AlistThemeConfig = {
  background: "https://你的图片域名/background.jpg"
};
</script>
<script defer src="https://cdn.jsdelivr.net/gh/newzi23/alist-themes@main/themes/custom/load.js"></script>
```

设置 `background: false` 可关闭外部图片，只用渐变。第三方图片请求失败或超过 15 秒时保留渐变，不阻塞页面。

## 为什么旧版没效果

- 旧入口指向 `DIO233Brando/better-alist-custom`，该资源返回 404。
- 本仓库原来的 `header.html` 是空文件。
- `insertAdjacentHTML()` 插入的 script 不会因此执行。
- 原头部没有引用 CSS 和背景脚本。
- 原脚本不检查 loading 元素是否存在，且在页面加载完成后执行可能遗漏清理。

修复后的入口使用真实的 link 和 script 元素加载资源，并防止重复加载。背景逻辑不依赖 loading 元素。

## 评论、播放器、计数、看板娘

旧 README 中的代码只是第三方库列表，不是已配置的组件。本主题默认不加载这些库：

- Valine 需要容器、初始化和自己的服务配置。
- APlayer / Meting 需要播放器元素和歌单 ID。
- 不蒜子需要计数展示元素。
- Live2D 的顺序/随机入口只能选一个，左/右定位样式也只能选一个；旧资源需要另外验证。

确定需要的组件与配置后再单独接入。不要同时粘贴旧版的两套 Live2D 入口。

## 验证和排查

```sh
node --test tests/theme.test.cjs
```

`public/index.html` 是独立的主题预览页，通过相对路径引用本地资源，可打开查看；它不代表真实 OpenList 页面测试。

浏览器开发者工具的 Network 中，`load.js`、`style.css`、`script.js` 应返回 200。Console 中以 `[alist-themes]` 开头的日志会提示资源失败。若都成功但背景不可见，需要检查当前 OpenList 版本中的容器背景；不要据此认定整个前端版本兼容。

卸载：删除后台添加的入口与可选配置，保存并刷新。主题不修改 OpenList 文件或数据。
