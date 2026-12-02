(function () {
  var box = document.getElementById("nowBanner");
  if (!box) return;
  var cells = box.querySelectorAll(".now-box");
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  if (typeof NOTICE !== "undefined" && NOTICE.text) {
    var ann = document.createElement("p");
    ann.className = "now-ann";
    ann.innerHTML = "<b>공지</b><span>" + esc(NOTICE.text) + "</span>" + (NOTICE.link ? '<a href="' + esc(NOTICE.link) + '">자세히 ›</a>' : "");
    box.insertBefore(ann, box.firstChild);
  }

  /* 한 시간 전과 비교한 순위 변동 */
  function chgOf(h, rank, now) {
    var ks = Object.keys(h || {}).filter(function (k) { return k.length === 13 && k < now; }).sort();
    if (!ks.length) return "";
    var p = h[ks[ks.length - 1]];
    if (p === null) return '<span class="now-new">NEW</span>';
    var d = p - rank;
    return d > 0 ? '<span class="now-up">▲' + d + "</span>" : d < 0 ? '<span class="now-down">▼' + (-d) + "</span>" : '<span class="now-same">–</span>';
  }
  /* 멜론 주간·월간에서 가수 이름이 "정국정국"처럼 두 번 오는 경우 한 번만 */
  function ar(a) { a = String(a == null ? "" : a).replace(/\s+/g, " ").trim(); var d = a.match(/^(.{2,}?)\s*\1$/); return d ? d[1].trim() : a; }
  /* 다른 사이트 곡과 맞출 때 쓰는 곡 이름: " - Clean Ver." 같은 뒤쪽 · 공백 · 기호를 빼고 비교 */
  function nkey(t) { return String(t || "").replace(/\s+-\s+.*$/, "").toLowerCase().replace(/[^0-9a-z가-힣]/g, ""); }
  function thumb(u) {
    if (!u) return '<span class="nc-th"></span>';
    var s = String(u);
    if (s.indexOf("/melon/resize") < 0) s += "/melon/resize/120/quality/80/optimize";
    return '<img class="nc-th" src="' + esc(s) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">';
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var OTHERS = [["genie", "지니"], ["bugs", "벅스"], ["flo", "플로"]];   /* data/ranks.json 이 생기면 칸이 자동으로 붙어요 */

  var melonBox = cells[0], mvBox = cells[1];
  mvBox.dataset.k = "mv";
  var grid = box.querySelector(".now-grid");

  function melonCell(el) {
    el.dataset.k = "melon";
    var cur = box.querySelector('[data-k="melon"]') || melonBox;
    cur.replaceWith(el);
    melonBox = el;
  }
  function melonMsg(t) {
    var el = document.createElement("div");
    el.className = "now-box";
    el.innerHTML = '<p class="now-lb">멜론 실시간</p><p class="now-wait">' + esc(t) + "</p>";
    melonCell(el);
  }

  var TST = (typeof location !== "undefined" && /[?&]test\b/.test(location.search)) ? ".test" : "";   /* index.html?test 로 열면 테스트 데이터(방탄 등)를 읽어요 */
  var melonP = fetch("data/melon" + TST + ".json?t=" + Math.floor(Date.now() / 6e5)).then(function (r) { if (!r.ok) throw "nofile"; return r.json(); });
  var ranksP = fetch("data/ranks" + TST + ".json?t=" + Math.floor(Date.now() / 6e5)).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });

  Promise.all([melonP, ranksP]).then(function (res) {
    var db = res[0], rk = res[1];
    var now = String(db.checked || "").slice(0, 13), songs = db.songs || {};
    var hc = (db.charts || {}).hot100 || {}, hp = (hc.periods || {}).latest || {}, hh = hc.history || {};

    /* TOP100 또는 HOT100 에 오른 곡을 모아 순위가 가장 높은 곡 하나를 크게 보여줘요 */
    var ids = {};
    Object.keys(songs).forEach(function (id) { if (songs[id].rank) ids[id] = 1; });
    Object.keys(hp).forEach(function (id) { if (hp[id] && typeof hp[id].rank === "number") ids[id] = 1; });
    var cand = Object.keys(ids).map(function (id) {
      var s = songs[id] || {}, h = hp[id] || {};
      var top = s.rank || null, hot = typeof h.rank === "number" ? h.rank : null;
      return { id: id, s: s, top: top, hot: hot, best: Math.min(top || 999, hot || 999), title: s.title || h.title || "", artist: ar(s.artist || h.artist), img: s.img || h.img };
    }).sort(function (a, b) { return a.best - b.best; });

    if (!cand.length) {   /* 둘 다 차트 밖이면 칸을 없애고 나머지를 넓혀요 */
      melonBox.remove();
      if (grid) grid.classList.add("no-chart");
      return;
    }

    var f = cand[0], cs = [];
    if (f.top) cs.push({ name: "TOP100", rank: f.top, chg: chgOf(f.s.history, f.top, now) });
    if (f.hot) cs.push({ name: "HOT100", rank: f.hot, chg: chgOf(hh[f.id], f.hot, now) });
    if (rk && rk.services) {
      var rnow = String(rk.checked || "").slice(0, 13), fk = nkey(f.title);
      OTHERS.forEach(function (o) {
        var d = rk.services[o[0]], best = null;
        if (!d) return;
        Object.keys(d.songs || {}).forEach(function (id) {
          var x = d.songs[id];
          if (x.rank && nkey(x.title) === fk && (!best || x.rank < best.rank)) best = x;
        });
        if (best) cs.push({ name: o[1], rank: best.rank, chg: chgOf(best.history, best.rank, rnow) });
      });
    }

    var ck = String(db.checked || ""), dd = new Date();
    var today = dd.getFullYear() + "-" + pad(dd.getMonth() + 1) + "-" + pad(dd.getDate());
    var when = (ck.slice(0, 10) === today ? "오늘 " : +ck.slice(5, 7) + "." + +ck.slice(8, 10) + " ") + ck.slice(11, 13) + ":00 기준";
    var age = db.checkedAt ? (Date.now() - Date.parse(db.checkedAt)) / 36e5 : 0;
    var stale = age >= 3;
    if (stale) when = Math.floor(age) + "시간 전 기준";
    var more = cand.length - 1;

    var el = document.createElement("a");
    el.className = "now-box now-chart";
    el.href = "streams.html#melon";
    el.innerHTML =
      '<p class="now-lb"><i class="' + (stale ? "" : "live") + '"></i>멜론 실시간<em class="' + (stale ? "stale" : "") + '">' + esc(when) + "</em></p>" +
      '<div class="nc-sg">' + thumb(f.img) + '<div class="nc-tx"><b>' + esc(f.title) + "</b><span>" + esc(f.artist) + "</span></div></div>" +
      '<div class="nc-cells">' + cs.map(function (c, i) {
        return '<div class="nc-c' + (i === 0 ? " hl" : "") + '"><small>' + c.name + "</small><b>" + c.rank + "<i>위</i></b><em>" + (c.chg || "") + "</em></div>";
      }).join("") + "</div>" +
      (more > 0 ? '<p class="nc-more">그 외 ' + more + "곡 진입 ›</p>" : "");
    melonCell(el);
  }).catch(function (e) {
    melonMsg(e === "nofile" ? "실시간 순위는 자동 수집이 시작되면 보여요." : "실시간 순위를 불러오지 못했어요.");
  });

  if (typeof VIDEOS === "undefined") return;
  var list = VIDEOS.filter(function (v) { return v.id; });
  var STEP = 1e8, SOON = 1e7, TTL = 10 * 60 * 1000;
  function fmt(n) {
    if (n < 1e4) return n.toLocaleString("ko-KR");
    var eok = Math.floor(n / 1e8), man = Math.floor((n % 1e8) / 1e4), s = "";
    if (eok) s += eok.toLocaleString("ko-KR") + "억 ";
    if (man || !eok) s += man.toLocaleString("ko-KR") + "만";
    return s.trim();
  }
  function goalOf(v, n) { return v.goal && v.goal > n ? v.goal : (Math.floor(n / STEP) + 1) * STEP; }
  function mvCell(stats, live, failed) {
    var rows = list.map(function (v) {
      var n = stats && stats[v.id] != null ? stats[v.id] : 0;
      return { v: v, n: n, goal: goalOf(v, n) };
    }).filter(function (r) { return r.n > 0; });
    var el = document.createElement("a");
    el.className = "now-box"; el.href = "videos.html";
    if (!rows.length) {
      el.innerHTML = '<p class="now-lb">MV 카운트다운</p><p class="now-wait">' + (failed ? "조회수를 불러오지 못했어요." : "불러오는 중...") + "</p>";
    } else {
      rows.sort(function (a, b) { return (a.goal - a.n) - (b.goal - b.n); });
      var r = rows[0], left = r.goal - r.n, prev = Math.max(0, r.goal - STEP);
      var pct = Math.max(0, Math.min(100, (r.n - prev) / (r.goal - prev) * 100));
      var badge = left <= SOON ? '<span class="now-hot soon">목표 임박</span>' : "";
      el.innerHTML = '<p class="now-lb mv">MV 카운트다운' + badge + "<em>유튜브</em></p>" +
        '<div class="now-row"><span class="now-big now-goal">' + fmt(r.goal) + "</span>" +
        '<div class="now-t"><b>' + esc(r.v.title) + "</b><span>까지 <strong>" + fmt(left) + " 회</strong> 남음</span></div></div>" +
        '<div class="now-bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>';
    }
    el.dataset.k = "mv";
    var cur = box.querySelector('[data-k="mv"]');
    if (cur) cur.replaceWith(el);
  }
  mvCell(null, false);
  if (typeof YT_API_KEY === "undefined" || !YT_API_KEY || !list.length) { mvCell(null, false, true); return; }
  try {
    var c = JSON.parse(localStorage.getItem("yt-stats-v1") || "null");
    if (c && Date.now() - c.t < TTL && list.every(function (v) { return c.d[v.id] != null; })) { mvCell(c.d, true); return; }
  } catch (e) {}
  fetch("https://www.googleapis.com/youtube/v3/videos?part=statistics&id=" + list.map(function (v) { return v.id; }).join(",") + "&key=" + encodeURIComponent(YT_API_KEY))
    .then(function (r) { return r.json(); }).then(function (j) {
      if (!j.items) throw 0;
      var d = {};
      j.items.forEach(function (it) { d[it.id] = parseInt(it.statistics.viewCount, 10); });
      mvCell(d, true);
      try { localStorage.setItem("yt-stats-v1", JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
    }).catch(function () { mvCell(null, false, true); });
})();
