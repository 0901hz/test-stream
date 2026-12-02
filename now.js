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

  function topRank(s) {
    var base = String(s.title || "").replace(/\s+-\s+.*$/, "");
    var r = ((window.RECORDS || {}).charted || []).filter(function (x) { return x.title === base; })[0];
    var p = s.peak ? s.peak.rank : null;
    if (r && r.hot && (p == null || r.hot < p)) return { rank: r.hot, at: "" };
    return s.peak ? { rank: p, at: s.peak.at } : { rank: "-", at: "" };
  }
  function change(s, now) {
    var h = s.history || {}, keys = Object.keys(h).filter(function (k) { return k.length === 13 && k < now; }).sort();
    if (!keys.length) return "";
    var p = h[keys[keys.length - 1]];
    if (p === null) return '<span class="now-new">NEW</span> · ';
    var d = p - s.rank;
    return d > 0 ? '<span class="now-up">▲' + d + "</span> · " : d < 0 ? '<span class="now-down">▼' + (-d) + "</span> · " : '<span class="now-same">–</span> · ';
  }
  function melonCell(html) {
    var a = document.createElement("a");
    a.className = "now-box"; a.href = "streams.html#melon"; a.innerHTML = html;
    cells[0].replaceWith(a);
  }
  fetch("data/melon.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (db) {
    var now = String(db.checked || "").slice(0, 13);
    var songs = Object.keys(db.songs || {}).map(function (k) { return db.songs[k]; });
    var on = songs.filter(function (s) { return s.rank; }).sort(function (a, b) { return a.rank - b.rank; });
    var lb = '<p class="now-lb"><i class="' + (on.length ? "live" : "") + '"></i>멜론 실시간<em>' + esc(String(db.checked || "").slice(11, 13)) + ":00 기준</em></p>";
    if (on.length) {
      var s = on[0];
      var more = on.slice(1);
      melonCell(lb +
        '<div class="now-row"><span class="now-big">' + s.rank + "<small>위</small></span>" +
        '<div class="now-t"><b>' + esc(s.title) + "</b><span>" + change(s, now) + "최고 " + topRank(s).rank + "위</span></div></div>" +
        (more.length ? '<p class="now-sub2">그 외 ' + more.length + "곡 진입 ›</p>" : ""));
    } else {
      var best = songs.filter(function (s) { return s.peak; }).sort(function (a, b) { return a.peak.rank - b.peak.rank; })[0];
      melonCell(lb +
        '<div class="now-row"><span class="now-big now-out">차트 밖</span>' +
        '<div class="now-t">' + (best ? "<b>" + esc(best.title) + "</b><span>기록 시작 후 최고 " + best.peak.rank + "위 · 같이 다시 올려 봐요</span>" : "<span>지금 TOP 100 안에 있는 곡이 없어요</span>") + "</div></div>");
    }
  }).catch(function () {
    melonCell('<p class="now-lb">멜론 실시간</p><p class="now-wait">실시간 순위는 자동 수집이 시작되면 보여요.</p>');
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
    var cur = box.querySelectorAll(".now-box")[1];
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
