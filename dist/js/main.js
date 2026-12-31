/* DayNight — 哪吒监控 v0 经典主题的 v2 移植版（无构建、原生 JS）
 * 【自开发修改·2026-12-31·移植自 midoks/nezha resource/static/theme-daynight（v0.15.2 时代）：
 *   v0 主题只有 css/静态模板（数据由 v0 面板服务端渲染），本文件按 v2 数据结构重写全部数据逻辑：
 *   REST /api/v1/setting + /api/v1/profile，实时 WS /api/v1/ws/server；新增 localStorage 主题记忆与 mock 预览模式。】 */
(function () {
  "use strict";

  var $ = function (sel) { return document.querySelector(sel); };
  var app = $("#app");
  var MOCK = new URLSearchParams(location.search).has("mock");

  /* ---------- 工具 ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function GiB(bytes) {
    var b = Number(bytes) || 0, units = ["B", "KiB", "MiB", "GiB", "TiB"], i = 0;
    while (b >= 1024 && i < units.length - 1) { b /= 1024; i++; }
    return (i === 0 ? b : b.toFixed(2)) + " " + units[i];
  }
  function uptime(seconds) {
    var s = Number(seconds) || 0, d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    if (d > 0) return d + " 天 " + h + " 小时";
    if (h > 0) return h + " 小时 " + m + " 分";
    return m + " 分钟";
  }
  function pctClass(p) { return p < 60 ? "fine" : p < 85 ? "warning" : "error"; }
  function bar(label, p) {
    p = Math.max(0, Math.min(100, Number(p) || 0));
    return '<li class="' + label + '-bar"><div><div class="ui progress ' + pctClass(p) +
      '"><div class="progress-bar" style="width:' + p.toFixed(1) + '%"></div></div></div><p>' +
      p.toFixed(1) + "%</p></li>";
  }

  /* ---------- 卡片渲染（DOM 结构对齐 v0 main.css 的 grid-template-areas） ---------- */
  function card(it, nowMs) {
    var h = it.host || {}, st = it.state || {};
    var flag = (it.country_code || h.country_code || (it.geoip && it.geoip.country_code) || "").toLowerCase();
    var online = it.last_active ? (nowMs - Date.parse(it.last_active)) < 120000 : Number(st.uptime) > 0;
    var memPct = h.mem_total ? (st.mem_used || 0) / h.mem_total * 100 : 0;
    var diskPct = h.disk_total ? (st.disk_used || 0) / h.disk_total * 100 : 0;
    var swpPct = h.swap_total ? (st.swap_used || 0) / h.swap_total * 100 : 0;
    var sysName = [h.platform, h.platform_version].filter(Boolean).join(" ") || "-";
    var cpuArr = Array.isArray(h.cpu) ? h.cpu : [];
    var cpuName = cpuArr[0] ? String(cpuArr[0]).split("@")[0].trim() : "-";
    var flagHtml = flag ? '<img src="img/flag/' + esc(flag.toUpperCase()) + '.png" alt="' + esc(flag) + '">' : "-";
    return '<div class="server-info-container' + (online ? "" : " is-offline") + '"><div class="info-body"><ul>' +
      '<li><span class="' + (online ? "state-online" : "state-offline") + '">' + (online ? "在线" : "离线") + "</span></li>" +
      '<li><h3 title="' + esc(it.name) + '">' + esc(it.name) + "</h3></li>" +
      '<li>' + flagHtml + "</li>" +
      '<li><p title="' + esc(cpuName) + '">' + esc(sysName) + "</p></li>" +
      '<li><p>' + esc((it.country_code || (it.geoip && it.geoip.country_code) || "-").toUpperCase()) + "</p></li>" +
      '<li><p>' + GiB(h.mem_total) + "</p></li>" +
      '<li><p>' + (st.uptime ? uptime(st.uptime) : "-") + "</p></li>" +
      '<li><p>' + GiB(h.swap_total) + " / " + GiB(st.swap_used) + "</p></li>" +
      '<li><p>' + GiB(h.disk_total) + " / " + GiB(st.disk_used) + "</p></li>" +
      '<li><p>' + GiB(st.net_out_transfer) + "</p></li>" +
      '<li><p>' + GiB(st.net_in_transfer) + "</p></li>" +
      bar("cpu", st.cpu) + bar("ram", memPct) + bar("disk", diskPct) +
      "</ul></div></div>";
  }

  function renderAll(payload) {
    var servers = Array.isArray(payload.servers) ? payload.servers : [];
    var nowMs = payload.now ? payload.now : Date.now();
    /* v2 的 now 是秒级时间戳；last_active 是 ISO 字符串——统一到毫秒 */
    if (nowMs < 1e12) nowMs *= 1000;
    servers.sort(function (a, b) { return (a.display_index || 0) - (b.display_index || 0) || a.id - b.id; });
    app.innerHTML = servers.map(function (s) { return card(s, nowMs); }).join("") ||
      '<div class="server-info-container"><div class="info-body"><ul><li><span class="state-offline">暂无数据</span></li></ul></div></div>';
    $("#footer-count").textContent = "在线 " + (payload.online != null ? payload.online : servers.length) + " / 共 " + servers.length + " 台";
  }

  /* ---------- 主题/布局切换（v0 mode.js 移植 + localStorage 记忆） ---------- */
  function setTheme(mode, persist) {
    document.body.setAttribute("data-theme", mode);
    if (persist !== false) localStorage.setItem("daynight:theme", mode);
  }
  function setGridList(mode, persist) {
    document.body.setAttribute("data-gridlist", mode);
    if (persist !== false) localStorage.setItem("daynight:gridlist", mode);
  }
  function applySaved() {
    var t = localStorage.getItem("daynight:theme"), g = localStorage.getItem("daynight:gridlist");
    if (t === "dark" || t === "light") setTheme(t, false);
    else if (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark", false);
    if (g === "grid" || g === "list") setGridList(g, false);
  }
  var sidebarLis = document.querySelectorAll(".sidebar-container ul li");
  sidebarLis[0].addEventListener("click", function () { setTheme("light"); });
  sidebarLis[1].addEventListener("click", function () { setTheme("dark"); });
  sidebarLis[2].addEventListener("click", function () { setGridList("grid"); });
  sidebarLis[3].addEventListener("click", function () { setGridList("list"); });
  var darkLight = $("#dark-light");
  if (darkLight) darkLight.addEventListener("change", function () {
    setTheme(this.checked ? "dark" : "light");
  });
  applySaved();

  /* navtop.js 移植：回到顶部 */
  var backTop = $("#back-to-top");
  window.addEventListener("scroll", function () {
    backTop.classList.toggle("show", window.scrollY > 300);
  });
  backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- 数据接入 ---------- */
  function guestMode() {
    app.hidden = true;
    $("#login-required").hidden = false;
  }

  function startLive() {
    var proto = location.protocol === "https:" ? "wss://" : "ws://";
    var ws = new WebSocket(proto + location.host + "/api/v1/ws/server");
    ws.onmessage = function (ev) {
      try {
        var payload = JSON.parse(ev.data);
        if (payload && payload.servers) renderAll(payload);
      } catch (e) { /* 非 JSON 帧（如鉴权错误文本）忽略 */ }
    };
    ws.onclose = function () {
      /* 断线自动重连（指数退避封顶 30s） */
      setTimeout(startLive, Math.min((startLive._delay = (startLive._delay || 1000) * 2), 30000));
    };
    ws.onopen = function () { startLive._delay = 1000; };
  }

  function boot() {
    /* 站点名（公开接口） */
    fetch("/api/v1/setting").then(function (r) { return r.json(); }).then(function (js) {
      var c = js && js.data && js.data.config;
      if (c && c.site_name) {
        $("#site-name").textContent = c.site_name;
        $("#footer-site").textContent = c.site_name;
        document.title = c.site_name;
      }
    }).catch(function () {});
    /* 登录态判定：强制登录开启时，游客拿不到任何数据，直接给登录引导 */
    fetch("/api/v1/profile").then(function (r) { return r.json(); }).then(function (js) {
      if (js && js.error) { guestMode(); return; }
      startLive();
    }).catch(function () { guestMode(); });
  }

  /* ---------- mock 预览：?mock=1 时不连 WS，用样例数据看设计 ---------- */
  function mockBoot() {
    var now = Date.now(), iso = new Date(now - 3000).toISOString();
    var mk = function (name, cc, cpu, mem, mt, dk, dt, up, plat, ver, cores) {
      return {
        id: 1, name: name, country_code: cc, last_active: iso, display_index: 0,
        host: { platform: plat, platform_version: ver, mem_total: mt, disk_total: dt, swap_total: 2147483648,
                arch: "x86_64", boot_time: Math.floor((now - up * 1000) / 1000), cpu: [cores + " Virtual Core"] },
        state: { cpu: cpu, mem_used: mem, swap_used: 1073741824, disk_used: dk,
                 net_in_transfer: 21474836480, net_out_transfer: 26843545600,
                 net_in_speed: 48560, net_out_speed: 8270, uptime: up,
                 tcp_conn_count: 45, udp_conn_count: 4, process_count: 298 }
      };
    };
    renderAll({
      now: now, online: 2,
      servers: [
        mk("gz-lighthouse", "cn", 2.2, 2860000000, 4190000000, 10200000000, 74800000000, 7460000, "ubuntu", "24.04", "Intel(R) Xeon(R) Platinum 8255C CPU @ 2.50GHz 4 Virtual Core"),
        mk("ai-lan1.11", "cn", 9.9, 9300000000, 20400000000, 93000000000, 134000000000, 1560000, "ubuntu", "26.04", "AMD Ryzen 9 5950X 16-Core Processor 4 Virtual Core"),
        mk("tencentyun-vps", "jp", 34.6, 700000000, 2060000000, 29000000000, 52700000000, 22700000, "ubuntu", "24.04", "Intel(R) Xeon(R) Platinum 8255C CPU @ 2.50GHz 2 Virtual Core"),
        mk("off-line-demo", "us", 0, 1000000000, 2000000000, 5000000000, 40000000000, 86400, "debian", "12", "Demo Offline Core 2 Virtual Core")
      ]
    });
    var off = app.querySelectorAll(".server-info-container")[3];
    if (off) {
      off.classList.add("is-offline");
      var badge = off.querySelector("li span");
      if (badge) { badge.className = "state-offline"; badge.textContent = "离线"; }
    }
    $("#footer-count").textContent = "在线 3 / 共 4 台（mock 预览）";
  }

  if (MOCK) mockBoot(); else boot();
})();
