# RUNBOOK —— nezha-theme-daynight

## 部署方式（重要：与常规模板安装不同）

- 本仓为**私仓**，面板 `前端管理→install` 走匿名 GitHub 下载会 404——**不能走面板安装**。
- 实际部署=**nginx 层直供**（GZ vhost `nezha-dashboard`）：
  - 主题文件落 GZ `/var/www/daynight-dist/`（root:www-data，全可读）；
  - vhost 内 `location / { root /var/www/daynight-dist; index index.html; try_files $uri $uri/ /index.html; }`；
  - `/api/`、`/dashboard`、`/api/v1/ws/`、`/proto.NezhaService/` 照旧反代面板（同源，cookie/WebSocket 全兼容）；
  - 面板 `config.yaml` 的 `user_template` 保持 `nazhua-dist`（面板内置机制未动，前台由 nginx 层接管）。
- 更新流程：本地改 `dist/` → rsync 上 GZ `~/daynight-dist-upload/` → GZ root `cp -a` 到 `/var/www/daynight-dist/` → 即刻生效（纯静态，无需重启面板/nginx）。
- 回滚：vhost 还原 `.bak-<时间>-daynight`（恢复 location / 反代写法）→ `nginx -t` → reload——前台即回 nazhua。

## 日常操作

| 场景 | 操作 |
|---|---|
| 改主题样式/逻辑 | 改 `dist/` 下文件 → rsync 上 GZ → 刷新页面即生效（纯静态无构建） |
| 本地预览 | 静态服务指向 `dist/`，开 `?mock=1`（4 台样例机含 1 台离线，不连面板） |
| 面板侧模板列表 | 本主题不出现在面板「前端管理」列表（nginx 层接管，非面板模板机制） |
| 发布新版本 | `bash build.sh` → commit → `git push`（推网闸）→ GitHub Releases 页手动上传 daynight-dist.zip（或 API） |

## 回滚

- 主题问题：vhost 还原备份（恢复 `location /` 反代写法）→ reload——前台即回 nazhua，即时生效。
- 发布问题：GitHub Releases 页删 tag/资产重传。

## 已知边界

- 强制登录开启时，游客态前台显示登录引导横幅（数据不落地）——面板 `force_auth` 决定。
- GeoIP 仅国家级：旗帜/位置按面板 geoip 数据显示；面板 geoip 为空的机器（如近期重启过的）位置显示 "-"，等 agent IP 上报周期补全。
- 主题无构建链（纯静态），改完文件即生效，无需 npm。
- **面板升级/重启不影响本主题**（nginx 静态直供与面板进程解耦）。

## 部署方式更新（2026-12-31 标准化）

- **两仓已转公开**，部署走**面板标准机制**：管理后台→设置→前端管理→用户前端→仓库 `https://github.com/OT512/nezha-theme-daynight`→读取发布版本→安装→激活。
- 面板客户端不走代理且 github.com 被墙——面板的 release 取件源=GZ 自托管端点 `https://stat.gethost.online/nzthemes/repos/OT512/nezha-theme-daynight`（nginx 静态，勿删；新版本发布后更新该目录下 releases/tags/<tag> 与 dist.zip 即可）。
- ~~nginx 直供~~（2026-12-25→12-31 的过渡架构）已还原：vhost `location /` 恢复面板反代。
