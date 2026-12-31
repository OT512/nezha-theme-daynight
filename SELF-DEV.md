# SELF-DEV —— nezha-theme-daynight 自研能力清单

> **这是什么**：本项目自研能力的登记表（~/.zcode/AGENTS.md「自研清单登记律」）。建账 2026-12-31。
> **词表闸**：未设（文档纪律类）——挂账=依赖登记纪律与走查核对。

## 一、主题本体

### 1. DayNight v2 移植版（`dist/` 全套）【2026-12-31 引入】

- **名称**：DayNight——哪吒 v0 经典用户主题的 v2 移植版。
- **位置**：本仓 `dist/`（index.html + css/main.css[v0 原版]+css/additions.css[移植增量]+js/main.js[全新数据逻辑]+img/flag/195 面旗帜[v0 原版]）；发布形态=GitHub Release `dist.zip`（zip 内顶层 `dist/` 目录，哪吒 v2 模板系统要求的打包形态）。
- **作用**：替换哪吒 v2 面板默认用户前端：日/夜间双主题（☀/☾ 侧栏切换+localStorage 记忆+跟随系统首选项）、服务器卡片九宫格（在线徽章/国旗/系统/位置/内存/在线时长/交换/硬盘/总下载/总上传 + CPU/RAM/硬盘进度条，蓝/紫/红三档）、卡片/列表双布局、游客登录引导横幅（配 force_auth）、WS 断线自动重连。
- **使用与验证**：①本地预览：任意静态服务指向 `dist/`，开 `?mock=1`（4 台样例机含 1 台离线，不连面板）浏览器核对双主题双布局；②真机安装：管理后台→设置→前端管理→用户前端→仓库 `https://github.com/OT512/nezha-theme-daynight`→读取发布版本→安装→激活；③验证=前台渲染七台实时数据、☀/☾/▦/☰ 四钮生效、localStorage 刷新保持。
- **影响面**：仅面板「用户前端」呈现层；不动面板后端、agent、数据；回切=前端管理激活 `user-dist`（官方）或 `nazhua-dist` 一条指令。
- **坑**：①v2 打包要求 zip 内**顶层 `dist/` 目录**含 index.html（不是散文件在根）；②v0 css 依赖面板全局 semantic-ui/Font Awesome——移植增量 `additions.css` 补了进度条高度与 Unicode 图标回退，**勿删**；③`/api/v1/ws/server` 的 `now` 为秒级时间戳，与 `last_active`（ISO 字符串）比对时统一到毫秒；④游客态下 `/api/v1/profile` 返回 200+`{"error":"ApiErrorUnauthorized"}`（HTTP 仍是 200），判登录态要看响应体。
- **来源**：owner 2026-12-31 令「移植吧，然后建我们的私仓推上去」（REQUIREMENTS V-001）；蓝本=`midoks/nezha` `resource/static/theme-daynight`（v0.15.2，2023-06）。

### 2. `build.sh` 打包脚本【2026-12-31 引入】

- **作用**：`zip -r daynight-dist.zip dist`（顶层 dist/ 目录形态）。
- **使用与验证**：`bash build.sh` → 产出 `daynight-dist.zip`；发布=`gh release create <tag> daynight-dist.zip`。
- **影响面**：仅本地产物；release 资产名固定 `dist.zip`（面板 install 按 asset 名取件）。
- **来源**：同上。
