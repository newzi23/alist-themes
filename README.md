# OpenList / AList 自定义主题

根据[安稳的自定义头部教程](https://anwen-anyi.github.io/index/05-head.html)、[配套内容教程](https://anwen-anyi.github.io/index/06-body.html)与本仓库历史样式整理。感谢原作者。

## 安装

1. 打开 OpenList 管理后台的【设置 → 自定义 → 自定义头部】。
2. 备份当前自定义头部内容，然后删除旧版主题的 `fetch`、旧主题入口脚本，避免重复加载。保留与本主题无关的自定义代码。
3. 粘贴下面这一行并保存：

```html
<script defer src="https://cdn.jsdelivr.net/gh/newzi23/alist-themes@main/themes/custom/load.js"></script>
```

刷新 OpenList 前台即可使用。默认已启用仓库内的轻量 WebP 背景，并按浏览器本地日期每天轮换；安装不需要再粘贴图片列表。主题入口会加载同一分支版本的 CSS、脚本和组件。

只需这个入口，不必再往「自定义内容」复制教程的整段 HTML。如果你已经安装了旧版播放器、评论或页脚，请先移除重复部分，避免重复实例。不要删除与主题无关的自定义内容。

### 固定版本与回滚

日常使用可以使用上面的 `@main`，自动跟随仓库更新。需要固定版本时，把 `@main` 换成当前仓库的 GitHub 提交号：

```html
<script defer src="https://cdn.jsdelivr.net/gh/newzi23/alist-themes@提交号/themes/custom/load.js"></script>
```

将 `提交号` 替换为 GitHub 提交页面中的完整 SHA。固定版本可避免主题更新自动影响站点。回滚时，把入口地址中的版本号换回之前使用的提交号；CSS、脚本、组件和内置背景会一起回到该版本。

## 默认恢复的效果

- 仓库内的 WebP 背景按本地日期轮换，图片失败时显示渐变。
- 紧凑居中的页面布局，以及半透明毛玻璃顶栏、路径导航、文件卡片和弹窗。
- 霞鹜文楷字体与按钮悬停效果。
- 彩色波浪加载动画，最多 1.5 秒，不等待第三方资源。
- 一言与底部链接，保留管理入口，插入新页脚后才隐藏旧页脚。
- 不蒜子访问计数与单套左侧看板娘（上游默认在窄屏隐藏）。

主题主要使用 OpenList 页面中的 `.header`、`.body`、`.nav`、`.obj-box` 等结构选择器，并只作用于文件浏览页；管理、登录和安装页面保留原生样式。OpenList 前端版本可能调整页面结构，仍需在你的实际站点确认效果；独立预览不能代替真实站点检查。

## 可选组件与配置

需要自定义功能时，在入口**之前**放置配置。以下为可选配置示例；只安装每日背景不需要额外粘贴这些内容：

```html
<script>
window.AlistThemeConfig = {
  // backgrounds 替换默认轮换列表；图片 URL 应可公开访问。
  // backgrounds: ["https://你的域名/one.webp", "https://你的域名/two.webp"],
  // background: "https://你的域名/fixed.jpg", // 固定背景，优先于 backgrounds
  // backgroundDark: "https://你的域名/night.jpg", // 可选的深色主题专用背景
  font: true,
  loading: true,
  footer: true,
  hitokoto: true,
  counter: true,
  live2d: true,
  links: [
    { title: "博客", url: "https://你的博客域名/" }
  ]
};
</script>
<script defer src="https://cdn.jsdelivr.net/gh/newzi23/alist-themes@main/themes/custom/load.js"></script>
```

背景配置优先级：`background` 固定图 > `backgrounds` 自定义每日轮换 > 仓库自带的每日轮换图。轮换按浏览器本地日期计算，列表按顺序循环；在同一个本地日期下选择结果相同。配置 `background: false` 会关闭图片背景并显示 CSS 渐变；也可配置 `backgroundDark` 单独指定深色主题图片。自定义图片应使用公开 HTTPS 直链，建议压缩为 WebP 并启用 CDN 缓存。`font: false`、`hitokoto: false` 可关闭对应网络请求，`footer: false` 保留 OpenList 原页脚。第三方功能独立加载，一项失败不影响其他项。

快速切换到自己的图片列表时，将下面配置放在主题入口之前；列表替换为自己的 HTTPS 图片直链：

```html
<script>
window.AlistThemeConfig = {
  backgrounds: [
    "https://你的域名/backgrounds/one.webp",
    "https://你的域名/backgrounds/two.webp"
  ]
};
</script>
<script defer src="https://cdn.jsdelivr.net/gh/newzi23/alist-themes@main/themes/custom/load.js"></script>
```

如果已有 `AlistThemeConfig` 对象，把 `backgrounds` 合并进去，不要重复声明对象。配置中若同时存在 `background`，固定背景优先；删除它或设为 `undefined` 才会使用轮换列表。

### 音乐播放器

教程没有提供你的歌单。向上述配置添加 `music` 后自动加载 APlayer / Meting：

```js
music: {
  server: "netease", // QQ 音乐可用 tencent
  type: "playlist",
  id: "填写你自己的歌单ID"
}
```

也可使用 `music: { auto: "你的网易云或QQ音乐链接" }`。歌单解析依赖 Meting 的第三方接口及音乐平台权限，JS 返回 200 不代表歌单可播放。支持 `music.api` 覆盖 Meting API 模板。也可以完全绕开 Meting，配置自有可播放音频：

```js
music: {
  audio: [{ name: "曲名", artist: "歌手", url: "https://你的域名/song.mp3", cover: "https://你的域名/cover.jpg" }]
}
```

默认不自动播放，遵循浏览器播放策略。

### Valine 评论

教程的 appId/appKey 是占位值，需要使用你自己的服务：

```js
comments: {
  appId: "你的应用ID",
  appKey: "你的客户端AppKey",
  serverURLs: "你的LeanCloud服务地址"
}
```

这是公开客户端配置，**不要放管理密钥、MasterKey 或其他服务端密钥**。路由切换后的评论页归属行为遵循 Valine 默认初始化；本版未实现按目录切换评论线程。

### 看板娘

教程旧 itggg 服务已停供，更新推荐 nova1751。默认加载单套 sequential 入口和同版本左侧定位 CSS。`live2d: false` 关闭；也可以自定义：

```js
live2d: {
  script: "https://cdn.jsdelivr.net/gh/nova1751/live2d-api@widget-2.10.0/jsdelivr/sequential/autoload.min.js"
}
```

默认启用，模型及依赖由该项目提供；入口、运行时、模型清单及首模型的 moc/纹理资源已做 HTTP 检查。不能同时加载 sequential 与 random，两者有重复顶层变量。上游在窄屏默认不显示模型。模型渲染仍需在实际浏览器验证，WebGL、网络及上次保存的隐藏状态均会影响显示。自定义 `live2d.css` 可以换定位样式，勿同时加载左/右两份。

### 访问计数

默认启用，在新页脚创建计数元素后加载不蒜子脚本；`counter: false` 可关闭。不依赖教程旧的 `busuanzi.9420.ltd`，使用 `busuanzi.ibruce.info`。访问统计由第三方提供，数据可能与旧服务不同。

## 原版问题与维护

旧地址指向其他仓库、header.html 为空，且 insertAdjacentHTML 不执行嵌入脚本；原背景脚本还会访问不存在的 loading 元素。现在使用真实 DOM 节点加载 CSS、JS 和组件，并在 DOM 就绪后初始化。

没有照搬教程中隐藏通知关闭按钮、全局强制粗体、示例备案号和他人的联系方式，也没有加载现代浏览器不需要的 polyfill。未使用的图标库不预加载。

```sh
node --test tests/*.test.cjs
```

`public/index.html` 是本地预览，关闭图片、字体、一言和模型的外部请求，便于独立检查渐变及布局。开发者工具中 load.js、style.css、script.js、components.js 应返回 200；组件失败会输出 `[alist-themes]` 日志。

卸载：删除后台主题入口与配置，保存并刷新。主题不改 OpenList 文件和数据。
