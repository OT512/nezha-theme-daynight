/* DayNight — 哪吒监控 v0 经典主题的 v2 移植版（DOM 逐节点复刻）
 * 【自开发修改·2026-12-31·v0.2.0 重写：渲染 DOM 按 v0 home.html 逐节点复刻（li×14 + ui.progress + p 百分比），
 *   CSS 逐字节生效；数据层=v2 WS/REST → v0 数据形状映射器（now/last_active/live/Host/State 同名字段）；
 *   行为逐行移植=formatPercent 三档配色（内联背景色+width!important）、secondToDate、readableBytes、
 *   DarkMode 自动（17 点-4 点）、live 判定（10s）、WS 3s 重连、SweetAlert 断连提示、mode.js/navtop.js 原生化】 */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var MOCK = new URLSearchParams(location.search).has("mock");

  /* ---------- v0 格式化函数（逐行移植自 v0 home.html Vue methods） ---------- */
  function readableBytes(bytes) {
    if (!bytes) return "0B";
    var i = Math.floor(Math.log(bytes) / Math.log(1024)),
      sizes = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
    return parseFloat((bytes / Math.pow(1024, i)).toFixed(2)) + sizes[i];
  }
  function formatByteSize(bs) {
    var x = readableBytes(bs);
    return x !== "NaN undefined" ? x : "0B";
  }
  function secondToDate(s) {
    var d = Math.floor(s / 3600 / 24);
    if (d > 0) return d + " 天";
    var h = Math.floor((s / 3600) % 24), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
    return h + ":" + ("0" + m).slice(-2) + ":" + ("0" + sec).slice(-2);
  }
  var percentCache = {};
  function formatPercent(live, used, total) {
    var percent = live ? parseInt((used / total) * 100) || 0 : -1;
    if (!percentCache[percent]) {
      var cls = { ui: true, progress: true };
      var style = {
        "transition-duration": "300ms",
        "min-width": "unset",
        width: percent + "% !important"
      };
      if (percent < 0) {
        style["background-color"] = "slategray";
        cls.offline = true;
      } else if (percent < 51) {
        style["background-color"] = "#53B449";
        cls.fine = true;
      } else if (percent < 81) {
        style["background-color"] = "#FBB142";
        cls.warning = true;
      } else {
        style["background-color"] = "#F23D34";
        cls.error = true;
      }
      var parts = [];
      for (var k in cls) parts.push(k);
      percentCache[percent] = {
        classStr: parts.join(" "),
        styleStr: Object.keys(style).map(function (k2) { return k2 + ":" + style[k2]; }).join(";"),
        percent: percent
      };
    }
    return percentCache[percent];
  }

  /* ---------- v2 → v0 数据形状映射 ---------- */
  function toV0(payload) {
    var nowMs = payload.now ? payload.now : Date.now();
    if (nowMs < 1e12) nowMs *= 1000;
    var servers = (payload.servers || []).map(function (s) {
      var live = s.last_active ? (nowMs - Date.parse(s.last_active)) <= 10000 : false;
      return {
        ID: s.id,
        Name: s.name,
        live: live,
        Host: {
          Platform: (s.host && s.host.platform) || "-",
          CountryCode: (s.country_code || (s.geoip && s.geoip.country_code) || (s.host && s.host.country_code) || "").toUpperCase(),
          MemTotal: (s.host && s.host.mem_total) || 0,
          SwapTotal: (s.host && s.host.swap_total) || 0,
          DiskTotal: (s.host && s.host.disk_total) || 0
        },
        State: s.state ? {
          CPU: s.state.cpu || 0,
          MemUsed: s.state.mem_used || 0,
          SwapUsed: s.state.swap_used || 0,
          DiskUsed: s.state.disk_used || 0,
          NetInTransfer: s.state.net_in_transfer || 0,
          NetInSpeed: s.state.net_in_speed || 0,
          NetOutTransfer: s.state.net_out_transfer || 0,
          NetOutSpeed: s.state.net_out_speed || 0,
          Uptime: s.state.uptime || 0
        } : null
      };
    });
    servers.sort(function (a, b) { return a.ID - b.ID; });
    return { now: nowMs, servers: servers, online: payload.online };
  }

  /* ---------- 卡片 DOM（逐节点复刻 v0 home.html） ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function barLi(cls, label, live, used, total) {
    var fp = formatPercent(live, used, total);
    return '<li><div class="' + cls + '-bar"><div><h4>' + label + "</h4></div>" +
      '<div class="' + fp.classStr + '" title="' + fp.percent + '%">' +
      '<div class="progress-bar" role="progressbar" aria-valuenow="' + fp.percent +
      '" aria-valuemin="0" aria-valuemax="100" style="' + fp.styleStr + '"><p>' + fp.percent + "%</p></div>" +
      "</div></div></li>";
  }
  function card(server) {
    var fpFlag = server.Host && server.Host.CountryCode
      ? server.Host.CountryCode.toUpperCase()
      : "CN";
    return '<div class="server-info-container" id="' + esc(server.ID) + '"><div class="info-body"><ul class="server-info-body-container">' +
      '<li><div class="state-' + (server.live ? "online" : "offline") + '"><p>' + (server.live ? "Running" : "Down") + "</p></div></li>" +
      "<li><h3>" + esc(server.Name) + "</h3></li>" +
      '<li><img src="img/flag/' + esc(fpFlag) + '.png" title="' + esc(fpFlag) + '" onerror="this.style.display=\'none\'"></li>' +
      "<li>" + esc(server.Host.Platform) + "</li>" +
      "<li>" + esc(fpFlag) + "</li>" +
      "<li>" + formatByteSize(server.State ? server.State.MemUsed : 0) + " / " + formatByteSize(server.Host.MemTotal) + "</li>" +
      "<li>" + (server.State ? secondToDate(server.State.Uptime) : "-") + "</li>" +
      "<li>" + formatByteSize(server.State ? server.State.SwapUsed : 0) + " / " + formatByteSize(server.Host.SwapTotal) + "</li>" +
      "<li>" + formatByteSize(server.State ? server.State.DiskUsed : 0) + " / " + formatByteSize(server.Host.DiskTotal) + "</li>" +
      "<li>" + formatByteSize(server.State ? server.State.NetInTransfer : 0) + " (" + formatByteSize(server.State ? server.State.NetInSpeed : 0) + "/s)</li>" +
      "<li>" + formatByteSize(server.State ? server.State.NetOutTransfer : 0) + " (" + formatByteSize(server.State ? server.State.NetOutSpeed : 0) + "/s)</li>" +
      barLi("cpu", "CPU", server.live, server.State ? server.State.CPU : 0, 100) +
      barLi("ram", "RAM", server.live, server.State ? server.State.MemUsed : 0, server.Host.MemTotal) +
      barLi("disk", "硬盘", server.live, server.State ? server.State.DiskUsed : 0, server.Host.DiskTotal) +
      "</ul></div></div>";
  }

  function renderAll(payload) {
    var data = toV0(payload);
    app.innerHTML = data.servers.map(card).join("");
    var count = document.getElementById("footer-count");
    if (count) count.textContent = "在线 " + (data.online != null ? data.online : data.servers.length) + " / 共 " + data.servers.length + " 台";
  }

  /* ---------- 主题/布局切换（mode.js 原生化 + localStorage 记忆） ---------- */
  function trans() {
    document.body.classList.add("transition-theme");
    setTimeout(function () { document.body.classList.remove("transition-theme"); }, 1000);
  }
  function setTheme(mode, persist) {
    trans();
    document.body.setAttribute("data-theme", mode);
    var cb = document.querySelector("input[name=theme]");
    if (cb) cb.checked = mode === "dark";
    if (persist !== false) localStorage.setItem("daynight:theme", mode);
  }
  function setGridList(mode, persist) {
    trans();
    document.body.setAttribute("data-gridlist", mode);
    var cb = document.querySelector("input[name=grid]");
    if (cb) cb.checked = mode === "list";
    if (persist !== false) localStorage.setItem("daynight:gridlist", mode);
  }
  var lis = document.querySelectorAll(".sidebar-container ul li");
  lis[0].addEventListener("click", function () { setTheme("light"); });
  lis[1].addEventListener("click", function () { setTheme("dark"); });
  lis[2].addEventListener("click", function () { setGridList("grid"); });
  lis[3].addEventListener("click", function () { setGridList("list"); });
  var darkLight = document.querySelector("input[name=theme]");
  if (darkLight) darkLight.addEventListener("change", function () {
    setTheme(this.checked ? "dark" : "light");
  });
  /* DarkMode 自动（v0：17 点-4 点暗色） */
  (function () {
    var hour = new Date().getHours();
    if (hour > 17 || hour < 4) {
      var saved = localStorage.getItem("daynight:theme");
      if (!saved) setTheme("dark", false);
    } else if (!localStorage.getItem("daynight:theme")) {
      setTheme("light", false);
    } else {
      setTheme(localStorage.getItem("daynight:theme"), false);
    }
    if (localStorage.getItem("daynight:gridlist")) setGridList(localStorage.getItem("daynight:gridlist"), false);
  })();

  /* navtop.js 移植 */
  var hamburger = document.getElementById("hamburger-icon");
  if (hamburger) hamburger.addEventListener("click", function () {
    hamburger.classList.toggle("is-active");
  });
  var backTop = document.getElementById("back-to-top");
  window.addEventListener("scroll", function () {
    backTop.classList.toggle("show", window.scrollY > 300);
  });
  backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- 数据接入（v0 connect() 移植：WS 路径换 v2、断连 SweetAlert 保留） ---------- */
  var canShowError = true;
  function connect() {
    var wsProtocol = location.protocol === "https:" ? "wss" : "ws";
    var ws = new WebSocket(wsProtocol + "://" + window.location.host + "/api/v1/ws/server");
    ws.onopen = function () {
      if (!canShowError) canShowError = true;
    };
    ws.onmessage = function (evt) {
      try { renderAll(JSON.parse(evt.data)); } catch (e) { /* 非 JSON 忽略 */ }
    };
    ws.onclose = function () {
      if (canShowError) {
        canShowError = false;
        if (window.Swal) {
          Swal.fire({
            position: "top", icon: "error",
            title: "实时通道已断开",
            text: "无法获取最新监控数据",
            showConfirmButton: false, timer: 2000
          });
        }
      }
      setTimeout(connect, 3000);
    };
    ws.onerror = function () { ws.close(); };
  }
  function guestMode() {
    app.hidden = true;
    document.getElementById("login-required").hidden = false;
  }
  function boot() {
    fetch("/api/v1/setting").then(function (r) { return r.json(); }).then(function (js) {
      var c = js && js.data && js.data.config;
      if (c && c.site_name) {
        document.getElementById("site-brand").textContent = c.site_name;
        document.getElementById("footer-site-brand") && (document.getElementById("footer-site-brand").textContent = c.site_name);
        document.title = c.site_name;
      }
    }).catch(function () {});
    fetch("/api/v1/profile").then(function (r) { return r.json(); }).then(function (js) {
      if (js && js.error) { guestMode(); return; }
      connect();
    }).catch(function () { guestMode(); });
  }

  /* ---------- mock 预览：?mock=1 ---------- */
  function mockBoot() {
    var now = Date.now();
    var mk = function (id, name, cc, live, cpu, mem, mt, dk, dt, up, plat, ver) {
      var last = live ? new Date(now - 3000).toISOString() : new Date(now - 60000).toISOString();
      return {
        id: id, name: name, last_active: last, display_index: 0, country_code: cc,
        host: { platform: plat, platform_version: ver, mem_total: mt, disk_total: dt, swap_total: 2147483648 },
        state: { cpu: cpu, mem_used: mem, swap_used: 1073741824, disk_used: dk,
                 net_in_transfer: 21474836480, net_in_speed: 48560,
                 net_out_transfer: 26843545600, net_out_speed: 8270, uptime: up }
      };
    };
    renderAll({
      now: Math.floor(now / 1000), online: 3,
      servers: [
        mk(1, "gz-lighthouse", "cn", true, 2.2, 2860000000, 4190000000, 10200000000, 74800000000, 7460000, "ubuntu", "24.04"),
        mk(2, "ai-lan1.11", "cn", true, 9.9, 9300000000, 20400000000, 93000000000, 134000000000, 1560000, "ubuntu", "26.04"),
        mk(3, "tencentyun-vps", "jp", true, 34.6, 700000000, 2060000000, 29000000000, 52700000000, 22700000, "ubuntu", "24.04"),
        mk(4, "off-line-demo", "us", false, 0, 1000000000, 2000000000, 5000000000, 40000000000, 86400, "debian", "12")
      ]
    });
  }

  if (MOCK) mockBoot(); else boot();
})();
