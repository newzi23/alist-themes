# OpenList / AList 主题与每日背景

本仓库提供两种不同用法。先按你的目标选一种：

- **只给现有站点换背景（推荐给已有自定义头部的站点）**：保留原有自定义头部和页面样式，只替换背景图片地址。不要把 `load.js` 当成背景补丁。
- **从零安装本仓库整套主题**：使用主题入口，会同时加载本仓库的 CSS、脚本和组件；页面外观与组件会改变。

## 只替换背景，保留原站点效果

在 OpenList「设置 → 自定义 → 自定义头部」中保留现有全部内容。找到旧背景脚本给 `image.src` 赋值的那一行，例如：

```js
image.src = 'https://图片接口/随机图片';
```

只把这一行替换为下面代码。不要删除原来的 CSS、布局代码、组件脚本，也不要粘贴 `themes/custom/header.html` 的主题入口：

```js
const wallpapers = [
  'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@0ea352196ebb56a8eb08a37a07e57ac68fe0476a/themes/custom/backgrounds/darling.webp',
  'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@0ea352196ebb56a8eb08a37a07e57ac68fe0476a/themes/custom/backgrounds/anime-wallpaper.webp',
  'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@0ea352196ebb56a8eb08a37a07e57ac68fe0476a/themes/custom/backgrounds/anime-code.webp',
  'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@0ea352196ebb56a8eb08a37a07e57ac68fe0476a/themes/custom/backgrounds/hello-world.webp',
  'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@0ea352196ebb56a8eb08a37a07e57ac68fe0476a/themes/custom/backgrounds/kali-linux.webp',
  'https://cdn.jsdelivr.net/gh/newzi23/alist-themes@0ea352196ebb56a8eb08a37a07e57ac68fe0476a/themes/custom/backgrounds/wall.webp'
];
const date = new Date();
const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
image.src = wallpapers[((day % wallpapers.length) + wallpapers.length) % wallpapers.length];
```

这段代码使用原脚本已有的 `image` 对象，每天按浏览器本地日期选一张图，六张轮换。背景资源是 WebP，总计约 912 KB。固定到提交号的图片地址不会因仓库后续更新而改变；确认更新后，可以统一替换 URL 中的提交号。

保存后强制刷新页面。图片加载失败时，原脚本设置的背景兜底仍会生效。

## 从零安装整套主题

仅当你想采用本仓库整套样式和组件时使用。它会加载主题 CSS、脚本以及默认启用的字体、页脚、一言、计数和看板娘组件；**不要用它替换已有自定义头部来实现单纯换背景**。

在 OpenList「设置 → 自定义 → 自定义头部」加入：

```html
<script defer src="https://cdn.jsdelivr.net/gh/newzi23/alist-themes@main/themes/custom/load.js"></script>
```

本仓库整套主题默认使用内置 WebP 背景每日轮换。需要关闭某些组件或改为自己的背景时，才在入口脚本前设置 `window.AlistThemeConfig`。固定版本可以将 `@main` 换成 Git 提交 SHA；入口会让 CSS、脚本和组件使用同一版本。

## 文件与验证

- `themes/custom/backgrounds/`：压缩后的每日背景图。
- `themes/custom/script.js`：整套主题入口使用的默认每日背景轮换逻辑。
- `themes/custom/style.css`：整套主题样式。
- `themes/custom/components.js`：整套主题可选组件。
- `themes/custom/header.html`：整套主题入口示例，不是背景补丁。

运行仓库测试：

```sh
node --test tests/*.test.cjs
```

## 卸载整套主题

从自定义头部删除本仓库主题入口及专属配置，再恢复安装前备份。只替换背景的用法则恢复原 `image.src` 行即可。
