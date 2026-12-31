# nezha-theme-daynight — 哪吒监控 v2 用户主题：DayNight（v0 经典主题移植）

> **是什么**：把哪吒 v0.15.2 时代的经典用户主题 **DayNight**（原版嵌于 `midoks/nezha` 的 `resource/static/theme-daynight/`）移植到哪吒监控 **v2.x** 模板系统：日/夜间自动双主题、服务器卡片九宫格（系统/位置/内存/在线/交换/硬盘/下载/上传 + CPU/RAM/硬盘进度条）、卡片/列表双布局、右侧太阳/月亮/卡片/列表快捷侧栏。
> **来源**：v0 原版 css/js/旗帜图完整保存在 `v0-theme-origin/`（移植蓝本与素材来源）；v2 版按 v2 数据结构（REST `/api/v1/setting`、`/api/v1/profile`，WS `/api/v1/ws/server`）重写全部数据逻辑，无构建依赖（纯静态 HTML/CSS/JS）。
> **运行环境**：哪吒监控 v2.5.0+（现役面板=v2.13.0，`https://stat.gethost.online`）；用户前端装在 `/`，管理前端不受影响。
> **建立**：2026-12-31（owner 令「移植吧，然后建我们的私仓推上去」，缘起=owner 想要 v0 经典主题 DayNight/Hotaru，查明为 v0 主题无法直接装入 v2，遂移植）。

## 目录结构

```text
dist/                  ← 发布产物（即用静态站；release 的 dist.zip 就是打包它）
  index.html           ← 页面骨架（DOM 结构对齐 v0 main.css 的 grid-template-areas）
  css/main.css         ← v0 原版样式（逐字节沿用，未改动）
  css/additions.css    ← 移植增量（图标 Unicode 回退、进度条高度、登录横幅、离线置灰）
  js/main.js           ← v2 数据逻辑（WS 接入/卡片渲染/主题切换/localStorage 记忆/mock 模式）
  img/flag/*.png       ← 国旗图（v0 原版 195 面，按 geoip 国家码显示）
v0-theme-origin/       ← v0 原版主题存档（css/js/img，移植蓝本，勿删）
build.sh               ← 打包 dist/ → daynight-dist.zip（zip 内顶层 dist/ 目录）
docs/                  ← 文档
README.md / REQUIREMENTS.md / SELF-DEV.md / CHANGELOG.md / RUNBOOK.md
```

## 使用

- **安装**：管理后台 → 设置 → 前端管理 → 用户前端 → 仓库 `https://github.com/OT512/nezha-theme-daynight` → 读取发布版本 → 安装 → 激活（面板经代理下载，见 GZ 卡 (59)）。
- **回切**：激活 `user-dist`（官方主题）或 `nazhua-dist` 任一即可，本主题不驻留任何后端状态。
- **特性**：右上侧栏 ☀/☾ 切日夜间、▦/☰ 切卡片/列表；选择记忆在浏览器 localStorage（v0 无记忆，属移植增强）；游客态（强制登录开启时）显示登录引导横幅。
- **开发预览**：本地起任意静态服务（`python3 -m http.server --directory dist`）后访问 `?mock=1`——不连面板、用 4 台样例机（含 1 台离线）渲染整套设计。

## 移植边界（与 v0 原版的差异）

- v0 的数据由面板服务端渲染；v2 版改为浏览器端 WS/REST 拉取，DOM 结构对齐原版 css 选择器，样式逐字节沿用。
- Font Awesome 图标改用 Unicode 字形（☀☾▦☰▲◑），不引外部字体。
- 在线/离线判定：`last_active` 距今 <120s；离线卡片整体置灰。
- 新增 localStorage 主题记忆、WS 断线自动重连（指数退避封顶 30s）、mock 预览模式。

## 授权与致谢

- 原版主题嵌于 `midoks/nezha`（哪吒 v0.15.2 面板 fork，Apache-2.0 生态）；本移植仓为 estate 私有仓（OT512/nezha-theme-daynight），不对外分发。
