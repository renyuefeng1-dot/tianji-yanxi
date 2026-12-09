(function () {
  var TJ = window.TJ;
  var main = document.getElementById("main");
  var nav = document.getElementById("top-nav");
  var canvas = document.getElementById("stars");
  var header = document.querySelector(".site-header");
  var progress = document.getElementById("read-progress");
  var toTop = document.getElementById("to-top");
  var READINGS = ["tiandao", "rendao", "didao", "tieban"];
  var READING_LABEL = { tiandao: "天道 · 紫微斗数", rendao: "人道 · 易经六十四卦", didao: "地道 · 堪舆阳宅", tieban: "铁板神数" };
  var TRI = { "111": "乾", "000": "坤", "100": "震", "011": "巽", "010": "坎", "101": "离", "001": "艮", "110": "兑" };

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- header height -> CSS var (for scroll offsets) ----------
  function syncHeaderHeight() {
    if (!header) return;
    var h = Math.ceil(header.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--header-h", h + "px");
  }
  if (window.ResizeObserver && header) {
    new ResizeObserver(syncHeaderHeight).observe(header);
  }
  window.addEventListener("resize", syncHeaderHeight);
  syncHeaderHeight();

  // ---------- routing ----------
  function parseRoute() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    var parts = raw.split("/");
    var page = parts[1] || "home";
    var sec = parts[2] ? decodeURIComponent(parts[2]) : "";
    return { page: page || "home", sec: sec };
  }

  function renderNav(active) {
    nav.innerHTML = TJ.nav
      .map(function (item) {
        var cls = item.id === active ? ' class="on"' : "";
        var cur = item.id === active ? ' aria-current="page"' : "";
        return "<a" + cls + cur + ' href="' + item.href + '">' + esc(item.label) + "</a>";
      })
      .join("");
    // keep active pill visible in horizontally scrolling nav (mobile)
    var on = nav.querySelector("a.on");
    if (on) {
      var left = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
      nav.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    }
  }

  function pageHead(title, lead, backHref, backLabel) {
    return (
      '<div class="wrap page-head">' +
      '<a class="back" href="' + (backHref || "#/") + '">← ' + esc(backLabel || "返回总览") + "</a>" +
      "<h1>" + esc(title) + "</h1>" +
      (lead ? "<p>" + esc(lead) + "</p>" : "") +
      "</div>"
    );
  }

  // ---------- gua drawing (lines given bottom -> top) ----------
  function guaHtml(lines, cls) {
    var arr = lines.split("").reverse(); // display top line first
    return (
      '<span class="gua ' + (cls || "") + '" aria-hidden="true">' +
      arr.map(function (b) { return b === "1" ? '<i class="yang"></i>' : '<i class="yin"></i>'; }).join("") +
      "</span>"
    );
  }

  // ---------- blocks ----------
  function blockHtml(b) {
    if (b.type === "p") return "<p>" + esc(b.text) + "</p>";
    if (b.type === "h3") return "<h3>" + esc(b.h || b.text) + "</h3>";
    if (b.type === "note") return '<aside class="note">' + esc(b.text) + "</aside>";
    if (b.type === "ul" || b.type === "ol") {
      return "<" + b.type + ">" + b.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</" + b.type + ">";
    }
    if (b.type === "cards") {
      return (
        '<div class="def-list">' +
        b.items.map(function (c) {
          return (
            '<div class="def"><div class="def-h"><strong>' + esc(c.t) + "</strong>" +
            (c.m ? '<span class="def-m">' + esc(c.m) + "</span>" : "") +
            "</div><p>" + esc(c.d) + "</p></div>"
          );
        }).join("") +
        "</div>"
      );
    }
    if (b.type === "tri") {
      return (
        '<div class="tri-grid">' +
        b.items.map(function (t) {
          return (
            '<div class="tri">' + guaHtml(t.lines, "tri-gua") +
            '<div class="tri-b"><div class="def-h"><strong>' + esc(t.n) + "</strong><span class=\"def-m\">" + esc(t.x) + "</span></div>" +
            "<p>" + esc(t.d) + "</p></div></div>"
          );
        }).join("") +
        "</div>"
      );
    }
    if (b.type === "hex") return hexListHtml();
    return "";
  }

  function hexListHtml() {
    var list = TJ.hexagrams || [];
    var jump =
      '<nav class="hex-jump" aria-label="六十四卦快速跳转">' +
      list.map(function (h) {
        return '<a href="#/rendao/gua-' + h.n + '" data-scroll="gua-' + h.n + '" title="' + esc(h.name) + '">' + h.n + "</a>";
      }).join("") +
      "</nav>";
    var items = list.map(function (h) {
      return (
        '<article class="hex" id="gua-' + h.n + '">' +
        guaHtml(h.lines, "hex-gua") +
        '<div class="hex-b"><h4><span class="hex-n">第' + h.n + "卦</span>" + esc(h.name) + "</h4>" +
        '<p class="hex-m">上' + esc(h.up) + " · 下" + esc(h.low) + "</p>" +
        "<p>" + esc(h.d) + "</p></div></article>"
      );
    }).join("");
    return jump + '<div class="hex-list">' + items + "</div>";
  }

  // ---------- pages ----------
  function readingMeta(key) {
    var r = TJ.readings[key];
    var chars = 0;
    r.chapters.forEach(function (c) {
      c.blocks.forEach(function (b) {
        if (b.text) chars += b.text.length;
        if (b.items) b.items.forEach(function (i) { chars += typeof i === "string" ? i.length : (i.d || "").length + (i.t || "").length; });
      });
    });
    if (key === "rendao") (TJ.hexagrams || []).forEach(function (h) { chars += h.d.length; });
    return { chapters: r.chapters.length, chars: chars };
  }

  function renderHome() {
    var h = TJ.home;
    return (
      '<section class="wrap hero">' +
      '<p class="eyebrow">' + esc(h.eyebrow) + "</p>" +
      "<h1>" + esc(h.title) + "</h1>" +
      '<p class="lead">' + esc(h.lead) + "</p>" +
      '<p class="notice">' + esc(h.notice) + "</p>" +
      '<div class="section"><h2>站内文字讲义</h2><p>四篇讲义都可以在本站直接阅读，按章节连续往下读。</p>' +
      '<div class="grid">' +
      h.cards.map(function (c) {
        var key = c.href.replace("#/", "");
        var m = TJ.readings[key] ? readingMeta(key) : null;
        return (
          '<a class="card" href="' + c.href + '"><p class="kicker">' + esc(c.kicker) + "</p><h3>" + esc(c.title) + "</h3><p>" + esc(c.desc) + "</p>" +
          (m ? '<p class="card-meta">' + m.chapters + " 章 · 约 " + (Math.round(m.chars / 100) / 10).toFixed(1) + " 千字 · 开始阅读 →</p>" : "") +
          "</a>"
        );
      }).join("") +
      "</div></div>" +
      '<div class="section"><h2>十一册速览</h2><p>公开语料库按倪师授课分类整理的知识轴（编号保留原库习惯，无 06 册）。</p>' +
      '<div class="chips">' +
      h.books.map(function (b) { return '<span class="chip" title="' + esc(b.tip) + '">' + esc(b.name) + "</span>"; }).join("") +
      "</div></div>" +
      '<div class="section"><h2>其他</h2>' +
      '<div class="grid">' +
      '<a class="card" href="#/path"><p class="kicker">路径</p><h3>学习顺序</h3><p>先骨架，后细节，少走弯路。</p></a>' +
      '<a class="card minor" href="#/catalog"><p class="kicker">可选</p><h3>原课对照</h3><p>想听倪师原声时，从这里打开 B 站对应单元。不看视频也能读完讲义。</p></a>' +
      '<a class="card" href="#/sources"><p class="kicker">边界</p><h3>来源说明</h3><p>开源链接、许可与版权声明。</p></a>' +
      "</div></div></section>"
    );
  }

  function renderPath() {
    var p = TJ.path;
    return (
      pageHead(p.title, p.lead) +
      '<div class="wrap"><ol class="steps">' +
      p.steps.map(function (s, i) {
        return '<li><span class="num">' + (i + 1) + "</span><div><strong>" + esc(s.t) + "</strong><span>" + esc(s.d) + "</span></div></li>";
      }).join("") +
      "</ol>" +
      '<div class="reading-links">' +
      READINGS.map(function (k) { return '<a href="#/' + k + '">读' + esc(READING_LABEL[k]) + " →</a>"; }).join("") +
      "</div>" +
      '<div class="section"><h2>提醒</h2><ul>' +
      p.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
      "</ul></div></div>"
    );
  }

  function tocHtml(key, r) {
    var items = r.chapters.map(function (c) {
      return '<li><a href="#/' + key + "/" + c.id + '" data-scroll="' + c.id + '">' + esc(c.title) + "</a></li>";
    }).join("");
    return (
      '<details class="toc">' +
      "<summary>本篇目录<span class=\"toc-count\">" + r.chapters.length + " 章</span></summary>" +
      "<ol>" + items + "</ol></details>"
    );
  }

  function renderReading(key) {
    var r = TJ.readings[key];
    var idx = READINGS.indexOf(key);
    var prev = idx > 0 ? READINGS[idx - 1] : null;
    var next = idx < READINGS.length - 1 ? READINGS[idx + 1] : null;
    var m = readingMeta(key);

    var chapters = r.chapters.map(function (c) {
      return (
        '<section class="chapter" id="' + c.id + '">' +
        "<h2>" + esc(c.title) + "</h2>" +
        c.blocks.map(blockHtml).join("") +
        "</section>"
      );
    }).join("");

    return (
      '<article class="reading">' +
      '<div class="wrap page-head">' +
      '<a class="back" href="#/">← 返回总览</a>' +
      '<p class="eyebrow">' + esc(r.kicker) + " · 站内文字讲义</p>" +
      "<h1>" + esc(r.title) + "</h1>" +
      '<p class="read-meta">' + m.chapters + " 章 · 约 " + (Math.round(m.chars / 100) / 10).toFixed(1) + " 千字 · 预计阅读 " + r.minutes + " 分钟</p>" +
      '<p class="lead">' + esc(r.lead) + "</p>" +
      "</div>" +
      '<div class="wrap">' + tocHtml(key, r) + "</div>" +
      '<div class="wrap prose reading-body">' + chapters + "</div>" +
      '<div class="wrap section-end">' +
      '<aside class="minor-entry"><p class="kicker">可选 · 对照原课</p>' +
      "<p>本篇讲义可以独立读完。如果想听倪师原声、对照原课内容，可以到「原课对照」页找到 B 站对应单元。</p>" +
      '<a class="minor-link" href="#/catalog">打开原课对照 →</a></aside>' +
      '<nav class="pager" aria-label="上一篇下一篇">' +
      (prev ? '<a href="#/' + prev + '"><small>上一篇</small><span>' + esc(READING_LABEL[prev]) + "</span></a>" : '<a href="#/path"><small>先看</small><span>学习顺序</span></a>') +
      (next ? '<a class="next" href="#/' + next + '"><small>下一篇</small><span>' + esc(READING_LABEL[next]) + "</span></a>" : '<a class="next" href="#/"><small>回到</small><span>总览</span></a>') +
      "</nav></div></article>"
    );
  }

  function renderCatalog() {
    var c = TJ.catalog;
    var html =
      pageHead("原课对照（可选）", "这一页只是给想听倪师原声的人用的。四篇讲义都可以在站内直接阅读，不需要看视频。下面列出公开整理的课程单元，点击会在新窗口打开 B 站。", "#/", "返回总览") +
      '<div class="wrap catalog">';
    c.groups.forEach(function (g) {
      html += '<section class="catalog-block"><h3>' + esc(g.name) + "</h3>";
      if (g.note) html += '<p class="catalog-note">' + esc(g.note) + "</p>";
      if (typeof g.units[0] === "string") {
        g.units.forEach(function (name, i) {
          var p = i + 1 + 3;
          html +=
            '<a class="unit" href="' + g.base + "?p=" + p + '" target="_blank" rel="noopener noreferrer"><span>第' + (i + 1) + "卦 · " + esc(name) +
            '</span><span class="tag">B 站 P' + p + "</span></a>";
        });
      } else {
        g.units.forEach(function (u) {
          html +=
            '<a class="unit" href="' + g.base + "?p=" + u.p + '" target="_blank" rel="noopener noreferrer"><span>' + esc(u.t) +
            '</span><span class="tag">B 站 P' + u.p + "</span></a>";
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
      "</ul><h2>公开开源来源</h2><div class=\"links\">" +
      s.links.map(function (l) {
        return '<a class="link-row" href="' + l.href + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(l.title) + "</strong><span>" + esc(l.desc) + "</span></a>";
      }).join("") +
      "</div><h2>关于「黑猫」</h2><p>" + esc(s.heimao) + "</p></div>"
    );
  }

  var currentPage = null;

  function headerOffset() {
    if (!header || header.classList.contains("is-hidden")) return 0;
    var r = header.getBoundingClientRect();
    return Math.max(0, r.bottom);
  }

  function scrollToId(id, smooth) {
    var el = document.getElementById(id);
    if (!el) return false;
    var mobile = window.innerWidth < 760;
    var docTop = el.getBoundingClientRect().top + window.scrollY;
    // Mobile: a jump downward hides the header (same as reading downward), so no header offset is needed.
    if (mobile && header) {
      if (docTop > window.scrollY + 4 && docTop > header.getBoundingClientRect().height + 40) header.classList.add("is-hidden");
      else if (docTop <= window.scrollY) header.classList.remove("is-hidden");
    }
    var y = docTop - headerOffset() - 14;
    lastY = Math.max(0, y);
    window.scrollTo({ top: Math.max(0, y), behavior: smooth ? "smooth" : "auto" });
    return true;
  }

  function render() {
    var r = parseRoute();
    var page = r.page;
    var known = { home: 1, path: 1, tiandao: 1, rendao: 1, didao: 1, tieban: 1, catalog: 1, sources: 1 };
    if (!known[page]) page = "home";
    var samePage = currentPage === page;
    renderNav(page);

    if (!samePage) {
      var html;
      if (page === "home") html = renderHome();
      else if (page === "path") html = renderPath();
      else if (page === "catalog") html = renderCatalog();
      else if (page === "sources") html = renderSources();
      else html = renderReading(page);
      main.innerHTML = html;
      currentPage = page;
      // collapse TOC on small screens by default
      // TOC stays collapsed so the first chapter is visible right away; tap to expand.
    }

    if (r.sec) {
      requestAnimationFrame(function () { scrollToId(r.sec, false); });
    } else if (!samePage) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      if (header) header.classList.remove("is-hidden");
      lastY = 0;
    }
    updateProgress();
  }

  // in-page TOC / hex jump clicks: scroll without re-rendering
  main.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-scroll]");
    if (!a) return;
    e.preventDefault();
    var id = a.getAttribute("data-scroll");
    var href = a.getAttribute("href");
    if (history.replaceState) history.replaceState(null, "", href);
    var toc = a.closest("details.toc");
    if (toc && window.innerWidth < 760) toc.open = false;
    scrollToId(id, true);
  });

  // Mobile: hide the sticky header while reading downward, bring it back when scrolling up.
  var lastY = window.scrollY;
  var ticking = false;
  function autoHideHeader() {
    if (!header) return;
    var y = Math.max(0, window.scrollY);
    var mobile = window.innerWidth < 760;
    if (!mobile || y < headerOffset() + 40) {
      header.classList.remove("is-hidden");
    } else if (y > lastY + 6) {
      header.classList.add("is-hidden");
    } else if (y < lastY - 6) {
      header.classList.remove("is-hidden");
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(autoHideHeader); }
  }, { passive: true });
  window.addEventListener("resize", function () { if (window.innerWidth >= 760) header.classList.remove("is-hidden"); });

  function updateProgress() {
    var isReading = READINGS.indexOf(currentPage) >= 0;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    if (progress) {
      progress.style.transform = "scaleX(" + p + ")";
      progress.parentElement.hidden = !isReading;
    }
    if (toTop) {
      var ft = document.querySelector(".site-footer");
      var footerVisible = ft ? ft.getBoundingClientRect().top < window.innerHeight : false;
      toTop.hidden = window.scrollY < 600 || footerVisible;
    }
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ---------- stars ----------
  function stars() {
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
        pts.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.2 + 0.2, a: Math.random() * 0.45 + 0.08, s: Math.random() * 0.25 + 0.05 });
      }
      paint(0);
    }
    function paint(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var a = p.a * (0.65 + 0.35 * Math.sin(t + i));
        ctx.beginPath();
        ctx.fillStyle = "rgba(244,240,230," + a + ")";
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    var t = 0;
    function draw() {
      t += 0.008;
      for (var i = 0; i < pts.length; i++) {
        pts[i].y += pts[i].s;
        if (pts[i].y > h + 2) pts[i].y = -2;
      }
      paint(t);
      requestAnimationFrame(draw);
    }
    resize();
    if (!reduce) draw();
    window.addEventListener("resize", resize);
  }

  window.addEventListener("hashchange", render);
  render();
  stars();
})();
