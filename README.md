# OpenList / AList 自定义主题

根据[安稳的自定义头部教程](https://anwen-anyi.github.io/index/05-head.html)、[配套内容教程](https://anwen-anyi.github.io/index/06-body.html)与本仓库历史样式整理。感谢原作者。

## 安装

后台【设置 → 自定义 → 自定义头部】删除旧主题 fetch 和旧主题脚本，粘贴：

```html
<script defer src="https://cdn.jsdelivr.net/gh/newzi23/alist-themes@main/themes/custom/load.js"></script>
```

保存并刷新前台。正式使用建议把 `@main` 替换为验证过的提交号；入口及所有本仓库资源会保持同一版本。切回旧提交号即可回滚。

只需这个入口，不必再往「自定义内容」复制教程的整段 HTML。如果你已经安装了旧版播放器、评论或页脚，请先移除重复部分，避免重复实例。不要删除与主题无关的自定义内容。

## 默认恢复的效果

- 教程里的白天、夜间背景，图片失败时显示渐变。
- 半透明毛玻璃文件面板、导航、评论区域和搜索界面。
- 霞鹜文楷字体与按钮悬停效果。
- 彩色波浪加载动画，最多 1.5 秒，不等待第三方资源。
- 一言与底部链接，保留管理入口，插入新页脚后才隐藏旧页脚。
- 不蒜子访问计数与单套左侧看板娘（上游默认在窄屏隐藏）。

部分旧教程的 Hope UI 类名与前端版本有关；样式同时使用语义选择器，但仍需在你实际 OpenList 页面验证。独立预览不等于真实站点兼容测试。

## 可选组件与配置

在入口**之前**放置配置，例如：

```html
<script>
window.AlistThemeConfig = {
  // backgrounds 按本地日期每天换一张；background 可指定固定图片。
  // 两者都不写时使用教程里的背景；background: false 可关闭背景。
  // backgrounds: [
  //   "https://你的域名/backgrounds/one.webp",
  //   "https://你的域名/backgrounds/two.webp"
  // ],
  // background: "https://你的域名/day.jpg",
  // backgroundDark: "https://你的域名/night.jpg",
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

`backgrounds` 会按浏览器本地日期在列表中每天选择一张；如果同时配置 `background`，则固定图片优先。`background: false` 且不设置 `backgroundDark` 时关闭所有外部背景图。`font: false`、`hitokoto: false` 可关闭对应网络请求，`footer: false` 保留 OpenList 原页脚。第三方功能独立加载，一项失败不影响其他项。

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
