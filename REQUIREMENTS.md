# REQUIREMENTS.md —— nezha-theme-daynight 需求台账

> 依 `ServerDocs/PROJECT_RULES.md` 需求台账律：一行一条；**追加式，已录条目禁改写禁删除**；变更/否决=追加新行并注明「变更自第 N 条」。
> 建档：2026-12-31（随移植立项）。

| 编号 | 日期 | 来源 | 需求一句话 | 状态 |
|---|---|---|---|---|
| V-001 | 2026-12-31 | owner（zcode 会话） | owner 点名要装哪吒主题「DayNight、Hotaru」→ 查明两者为哪吒 **v0** 经典用户主题（嵌于 `midoks/nezha` 的 `resource/static/theme-daynight|hotaru`），v2.13 模板机制装不了 → owner 裁「移植吧，然后建我们的私仓推上去」 | 完成（v0.1.0 已发布并装面板；Hotaru 同为 v0 主题同因不移植，留档 `v0-theme-origin` 同源可随时同法移植） |
| V-002 | 2026-12-31 | owner（zcode 会话） | owner 问「midoks/nezha 这个仓库里有 DayNight 没有」→ 核实有（theme-daynight/theme-hotaru/theme-angel-kanade 三套 v0 用户主题，2023-06 v0.15.2 fork） | 已决（出处钉死） |
| V-003 | 2026-12-31 | owner（zcode 会话） | owner 问「没按标准格式装？设置里切皮肤不起作用」→ 确认 nginx 直供架构导致设置切换无效 → owner 裁「转公仓安装」：两仓转公开（DayNight/Hotaru）→ 面板前端管理标准安装（经自托管 release API 端点 /nzthemes/ 取件，绕开面板客户端不走代理+github.com 被墙的死结）→ vhost 还原面板原生服务。变更自 V-001（部署方式由 nginx 直供改为标准安装） | 完成（设置切换端到端验证：hotaru↔daynight 双向切换前台即时跟随） |
| V-004 | 2026-12-31 | owner（zcode 会话） | owner 报「Official 404 + 移植主题丑」→ 排查=面板 v2.13.0 **安装自定义模板会破坏内置模板解析**（`data/frontends/` 有自定义模板时 `user_template=user-dist` 被渲染成 AoBoBo/404；移除自定义模板即自愈，上游 bug）→ 撤下两移植主题（面板内移除；本仓公开保留作存档/上游修复后可重装），面板恢复内嵌 Official | 完成（面板 Official/Nazhua 互切验证正常） |
