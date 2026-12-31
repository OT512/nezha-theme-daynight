# RUNBOOK —— nezha-theme-daynight

## 日常操作

| 场景 | 操作 |
|---|---|
| 改主题样式/逻辑 | 改 `dist/` 下文件 → `bash build.sh` 出 zip → 本地 `?mock=1` 预览 → commit → `gh release create vX.Y.Z daynight-dist.zip -R OT512/nezha-theme-daynight` → 面板后台「前端管理」对该仓读版本→安装（自动覆盖旧版）→ 刷新前台 |
| 切换/回切前台主题 | 管理后台 → 设置 → 前端管理 → 激活目标模板（user-dist=官方 / nazhua-dist / daynight 任一） |
| 面板下载失败 | 面板 unit 已配 `HTTPS_PROXY`（65101 车道，GZ 卡 (59)）；若失败先查代理 env 与 GitHub 可达性 |

## 回滚

- 主题问题：前端管理激活 `user-dist`（官方主题），即时生效。
- 发布问题：`gh release delete <tag> -R OT512/nezha-theme-daynight` 后重发；已安装模板在面板「前端管理」可 remove。

## 已知边界

- 强制登录开启时，游客态前台显示登录引导横幅（数据不落地）——面板 `force_auth` 决定。
- GeoIP 仅国家级：旗帜按 `country_code` 显示，无城市/坐标（面板内置 ipinfo 免费库，GZ 卡 (59)）。
- 主题无构建链（纯静态），改完文件即生效，无需 npm。
