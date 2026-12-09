(function () {
  var TJ = window.TJ;
  var main = document.getElementById("main");
  var nav = document.getElementById("top-nav");
  var canvas = document.getElementById("stars");

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function routeId() {
    var h = (location.hash || "#/").replace(/^#\/?/, "");
    h = h.split("?")[0].replace(/\/$/, "");
    return h || "home";
  }

  function renderNav(active) {
    nav.innerHTML = TJ.nav
      .map(function (item) {
        var cls = item.id === active ? ' class="on"' : "";
        return "<a" + cls + ' href="' + item.href + '">' + esc(item.label) + "</a>";
      })
      .join("");
  }

  function pageHead(title, lead) {
    return (
      '<div class="wrap page-head">' +
      '<a class="back" href="#/">← 返回总览</a>' +
      "<h1>" +
      esc(title) +
      "</h1>" +
      (lead ? "<p>" + esc(lead) + "</p>" : "") +
      "</div>"
    );
  }

  function topicsHtml(topics) {
    return (
      '<div class="wrap topic-list">' +
      topics
        .map(function (t) {
          return (
            '<article class="topic"><h3>' +
            esc(t.h) +
            "</h3><p>" +
            esc(t.p) +
            "</p></article>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderHome() {
    var h = TJ.home;
    return (
      '<section class="wrap hero">' +
      '<p class="eyebrow">' +
      esc(h.eyebrow) +
      "</p>" +
      "<h1>" +
      esc(h.title) +
      "</h1>" +
      '<p class="lead">' +
      esc(h.lead) +
      "</p>" +
      '<p class="notice">' +
      esc(h.notice) +
      "</p>" +
      '<div class="grid">' +
      h.cards
        .map(function (c) {
          return (
            '<a class="card" href="' +
            c.href +
            '"><p class="kicker">' +
            esc(c.kicker) +
            "</p><h2>" +
            esc(c.title) +
            "</h2><p>" +
            esc(c.desc) +
            "</p></a>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="section"><h2>十一册速览</h2><p>公开语料库按倪师授课分类整理的知识轴（编号保留原库习惯，无 06 册）。</p>' +
      '<div class="chips">' +
      h.books
        .map(function (b) {
          return '<span class="chip" title="' + esc(b.tip) + '">' + esc(b.name) + "</span>";
        })
        .join("") +
      "</div></div>" +
      '<div class="section"><h2>从这里开始</h2>' +
      '<div class="grid">' +
      '<a class="card" href="#/path"><p class="kicker">路径</p><h3>学习顺序</h3><p>先骨架，后细节，少走弯路。</p></a>' +
      '<a class="card" href="#/catalog"><p class="kicker">跟课</p><h3>课程目录</h3><p>112 单元索引，跳到 B 站原视频。</p></a>' +
      '<a class="card" href="#/sources"><p class="kicker">边界</p><h3>来源说明</h3><p>开源链接、许可与版权声明。</p></a>' +
      "</div></div></section>"
    );
  }

  function renderPath() {
    var p = TJ.path;
    return (
      pageHead(p.title, p.lead) +
      '<div class="wrap"><ol class="steps">' +
      p.steps
        .map(function (s, i) {
          return (
            "<li><span class=\"num\">" +
            (i + 1) +
            '</span><div><strong>' +
            esc(s.t) +
            "</strong><span>" +
            esc(s.d) +
            "</span></div></li>"
          );
        })
        .join("") +
      "</ol>" +
      '<div class="section"><h2>提醒</h2><ul>' +
      p.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
      "</ul></div></div>"
    );
  }

  function renderTrack(key) {
    var d = TJ[key];
    return (
      pageHead(d.title, d.lead) +
      topicsHtml(d.topics) +
      '<div class="wrap section"><p class="lead" style="font-size:.95rem">' +
      esc(d.unitsNote) +
      ' <a href="#/catalog">查看课程目录</a></p></div>'
    );
  }

  function renderCatalog() {
    var c = TJ.catalog;
    var html =
      pageHead(c.title, c.lead) +
      '<div class="wrap catalog">';
    c.groups.forEach(function (g) {
      html += '<section class="catalog-block"><h3>' + esc(g.name) + "</h3>";
      if (g.note) html += "<p style=\"color:var(--ink-soft);font-size:.88rem;margin:0 0 .5rem\">" + esc(g.note) + "</p>";
      if (typeof g.units[0] === "string") {
        g.units.forEach(function (name, i) {
          var p = i + 1 + 3;
          var href = g.base + "?p=" + p;
          html +=
            '<a class="unit" href="' +
            href +
            '" target="_blank" rel="noopener noreferrer"><span>第' +
            (i + 1) +
            "卦 · " +
            esc(name) +
            '</span><span class="tag">B 站 P' +
            p +
            "</span></a>";
        });
      } else {
        g.units.forEach(function (u) {
          var href = g.base + "?p=" + u.p;
          html +=
            '<a class="unit" href="' +
            href +
            '" target="_blank" rel="noopener noreferrer"><span>' +
            esc(u.t) +
            '</span><span class="tag">B 站 P' +
            u.p +
            "</span></a>";
        });
      }
      html += "</section>";
    });
    html += "</div>";
    return html;
  }

  function renderSources() {
    var s = TJ.sources;
    return (
      pageHead(s.title, s.lead) +
      '<div class="wrap prose"><h2>版权与使用</h2><ul>' +
      s.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") +
      '</ul><h2>公开开源来源</h2><div class="links">' +
      s.links
        .map(function (l) {
          return (
            '<a class="link-row" href="' +
            l.href +
            '" target="_blank" rel="noopener noreferrer"><strong>' +
            esc(l.title) +
            "</strong><span>" +
            esc(l.desc) +
            "</span></a>"
          );
        })
        .join("") +
      '</div><h2>关于「黑猫」</h2><p>' +
      esc(s.heimao) +
      "</p></div>"
    );
  }

  function render() {
    var id = routeId();
    var known = { home: 1, path: 1, tiandao: 1, rendao: 1, didao: 1, tieban: 1, catalog: 1, sources: 1 };
    if (!known[id]) id = "home";
    renderNav(id);
    var html;
    if (id === "home") html = renderHome();
    else if (id === "path") html = renderPath();
    else if (id === "catalog") html = renderCatalog();
    else if (id === "sources") html = renderSources();
    else html = renderTrack(id);
    main.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function stars() {
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w, h, pts;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.floor((w * h) / 14000);
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.2 + 0.2,
          a: Math.random() * 0.45 + 0.08,
          s: Math.random() * 0.25 + 0.05
        });
      }
    }

    var t = 0;
    function draw() {
      t += 0.008;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var a = p.a * (0.65 + 0.35 * Math.sin(t + i));
        ctx.beginPath();
        ctx.fillStyle = "rgba(244,240,230," + a + ")";
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        p.y += p.s;
        if (p.y > h + 2) p.y = -2;
      }
      requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize);
  }

  window.addEventListener("hashchange", render);
  render();
  stars();
})();
