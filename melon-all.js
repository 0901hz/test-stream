/* melon-all.js : 멜론 차트 한눈에 보기 (melon-charts.html)
   data/melon.json 에 봇이 저장한 정국 곡 + 참여곡 순위를 TOP100 · HOT100 · 일간 · 주간 · 월간 · 연간 한 페이지에 모아 보여 줘요.
   곡별(기본): 곡마다 카드 하나에 6개 차트 순위  /  차트별: 차트마다 순서대로 쭉 */
(function () {
  var box = document.getElementById("maBox");
  var seg = document.getElementById("maSeg");
  var dateEl = document.getElementById("maDate");
  if (!box) return;

  var KEYS = ["top", "hot100", "day", "week", "month"];
  var TITLE = { top: "TOP100", hot100: "HOT100", day: "일간", week: "주간", month: "월간", year: "연간" };
  var db = null, view = "song";

  /* 멜론 주간·월간 페이지에서 가수 이름이 "정국정국"처럼 두 번 붙어 오는 경우가 있어서 한 번만 보여줘요 */
  function ar(a) { a = String(a == null ? "" : a).replace(/\s+/g, " ").trim(); var d = a.match(/^(.{2,}?)\s*\1$/); return d ? d[1].trim() : a; }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* 차트별 { label, at, ranks:{곡번호:{rank,title,artist}} } */
  function chart(k) {
    var out = { ranks: {}, label: "", at: "" }, songs = db.songs || {};
    if (k === "top") {
      out.at = db.checked || "";
      Object.keys(songs).forEach(function (id) { var s = songs[id]; if (typeof s.rank === "number") out.ranks[id] = { rank: s.rank, title: s.title, artist: s.artist }; });
    } else if (k === "day") {
      out.label = db.dailyDate || "";
      Object.keys(songs).forEach(function (id) { var s = songs[id], r = s.daily && out.label && s.daily[out.label]; if (typeof r === "number") out.ranks[id] = { rank: r, title: s.title, artist: s.artist }; });
    } else {
      var c = db.charts && db.charts[k], keys = c && c.periods ? Object.keys(c.periods).sort() : [];
      if (keys.length) { out.label = keys[keys.length - 1]; out.at = c.at || ""; out.ranks = c.periods[out.label] || {}; }
    }
    return out;
  }

  function nice(k, ch) {
    if (k === "day") { var d = String(ch.label).split("-"); return d.length === 3 ? +d[1] + "월 " + +d[2] + "일 기준" : ""; }
    if (k === "week") return ch.label ? String(ch.label).replace(/-/g, ".") + " 주간" : "";
    if (k === "month") { var m = String(ch.label).split("-"); return ch.label ? m[0] + "년 " + +m[1] + "월" : ""; }
    if (k === "year") return ch.label ? ch.label + "년" : "";
    var t = String(ch.at || "").match(/(\d+)-(\d+)-(\d+) (\d+:\d+)/);
    return t ? +t[2] + "." + +t[3] + " " + t[4].slice(0, 2) + ":00 기준" : "";   /* 몇 분에 읽었든 그 시간 정각으로 보여요 */
  }

  var TAB = { top: "top", hot100: "hot", day: "day" };   /* 곡 상세에서 열 탭 (주간·월간·연간은 그래프가 없어서 TOP100 탭) */
  function cell(k, r, chg) {
    return '<div class="ma-c' + (r ? " on" : "") + '"' + (TAB[k] ? ' data-tab="' + TAB[k] + '"' : "") + '><small>' + TITLE[k] + '</small>' +
      (r ? '<b>' + r.rank + '<i>위</i>' + (chg || "") + '</b>' : '<b class="no">-</b>') + '</div>';
  }

  function bySong(cs) {
    var songs = {};
    KEYS.forEach(function (k) {
      Object.keys(cs[k].ranks).forEach(function (id) {
        var r = cs[k].ranks[id], s = songs[id] || (songs[id] = { id: id, title: r.title, artist: ar(r.artist), r: {} });
        s.r[k] = r;
      });
    });
    /* 지금 어느 차트에도 없지만 기록이 있는 곡도 카드로 보여요 (칸은 모두 -) */
    Object.keys(db.songs || {}).forEach(function (id) {
      if (!songs[id]) songs[id] = { id: id, title: db.songs[id].title, artist: ar(db.songs[id].artist), r: {} };
    });
    var list = Object.keys(songs).map(function (id) {
      var s = songs[id], best = 999;
      KEYS.forEach(function (k) { if (s.r[k] && s.r[k].rank < best) best = s.r[k].rank; });
      s.best = best; return s;
    }).sort(function (a, b) { return a.best - b.best; });
    if (!list.length) return '<p class="lv-empty">차트에 오른 곡이 없어요.</p>';
    return list.map(function (s) {
      return '<div class="ma-card" data-id="' + esc(s.id) + '" tabindex="0" role="button" aria-label="' + esc(s.title) + ' 순위 그래프 보기"><h3>' + esc(s.title) + '</h3><p>' + esc(s.artist) + '</p><div class="ma-grid">' +
        KEYS.map(function (k) { var r = s.r[k]; return cell(k, r, r ? chgOf(k, s.id, cs[k], r.rank) : ""); }).join("") + '</div></div>';
    }).join("");
  }

  /* 순위 변동: TOP100·HOT100은 한 시간 전, 일간은 전날, 주간·월간·연간은 직전 집계와 비교해요 */
  function prevDay(l) { var d = new Date(l + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
  function chgOf(k, id, ch, rank) {
    var p, now = String(db.checked || "").slice(0, 13);
    if (k === "top" || k === "hot100") {
      var h = k === "top" ? (db.songs[id] || {}).history : db.charts && db.charts.hot100 && db.charts.hot100.history && db.charts.hot100.history[id];
      if (!h) return "";
      var ks = Object.keys(h).filter(function (x) { return x < now; }).sort();
      if (!ks.length) return "";
      p = h[ks[ks.length - 1]];
    } else if (k === "day") {
      var dd = (db.songs[id] || {}).daily, pl = ch.label && prevDay(ch.label);
      if (!dd || !pl || !(pl in dd)) return "";
      p = dd[pl];
    } else {
      var c = db.charts && db.charts[k], pk = c && c.periods ? Object.keys(c.periods).sort() : [], i = pk.indexOf(ch.label);
      if (i < 1) return "";
      var pr = c.periods[pk[i - 1]]; p = pr && pr[id] ? pr[id].rank : null;
    }
    if (p === undefined) return "";
    if (p === null) return '<span class="mc-chg new">NEW</span>';
    var d2 = p - rank;
    return d2 > 0 ? '<span class="mc-chg up">▲' + d2 + '</span>' : d2 < 0 ? '<span class="mc-chg down">▼' + (-d2) + '</span>' : '<span class="mc-chg same">–</span>';
  }

  function byChart(cs) {
    return KEYS.map(function (k) {
      var ch = cs[k], ids = Object.keys(ch.ranks).sort(function (a, b) { return ch.ranks[a].rank - ch.ranks[b].rank; });
      var h = '<h3 class="rec-h">멜론 ' + TITLE[k] + ' <span class="lv-hint">' + esc(nice(k, ch)) + '</span></h3>';
      if (!ids.length) return h + '<p class="lv-empty">차트에 오른 곡이 없어요.</p>';
      var like = k === "top";   /* 좋아요 수는 실시간 TOP100에서만 가져와요 */
      return h + '<div class="mc-list' + (like ? "" : " nolike") + '"><div class="mc-hd"><span class="h-rk">순위</span><span class="h-tx">곡정보</span><span class="h-al">앨범</span>' + (like ? '<span class="h-lk">좋아요</span>' : "") + '</div>' + ids.map(function (id) {
        var r = ch.ranks[id], s = db.songs[id] || {}, img = r.img || s.img || "";
        return '<div class="mc-row" data-id="' + esc(id) + '"' + (TAB[k] ? ' data-tab="' + TAB[k] + '"' : "") + ' tabindex="0" role="button" aria-label="' + esc(r.title) + ' 순위 기록 보기">' +
          '<span class="mc-rk">' + r.rank + '</span><span class="mc-cg">' + chgOf(k, id, ch, r.rank) + '</span>' +
          (img ? '<img class="mc-th" src="' + esc(img) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<span class="mc-th"></span>') +
          '<div class="mc-tx"><h3>' + esc(r.title) + '</h3><p>' + esc(ar(r.artist)) + '</p></div>' +
          '<span class="mc-al">' + esc(s.album || "") + '</span>' +
          (like ? '<span class="mc-lk"><i class="mc-heart" style="font-style:normal;color:#00cd3c">♥</i> ' + Number(s.likeCnt || 0).toLocaleString("ko-KR") + '</span>' : "") + '</div>';
      }).join("") + '</div>';
    }).join("");
  }

  function render() {
    if (seg) [].forEach.call(seg.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.dataset.v === view ? "true" : "false"); });
    if (!db) { box.innerHTML = '<p class="lv-empty">불러오는 중...</p>'; return; }
    var cs = {};
    KEYS.forEach(function (k) { cs[k] = chart(k); });
    box.innerHTML = (view === "song" ? bySong(cs) : byChart(cs));   /* 설명은 제목 옆 ⓘ 차트 안내로 옮겼어요 */
    if (dateEl) dateEl.textContent = nice("top", cs.top);
  }

  function openSong(el, tabEl) {
    if (!el || !window.mxOpen) return;
    window.mxOpen(el.dataset.id, (tabEl && tabEl.dataset.tab) || el.dataset.tab || "top");
  }
  box.addEventListener("click", function (e) { openSong(e.target.closest("[data-id]"), e.target.closest(".ma-c[data-tab]")); });
  box.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var el = e.target.closest("[data-id]"); if (!el || e.target !== el) return;
    e.preventDefault(); openSong(el, null);
  });

  if (seg) seg.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    view = b.dataset.v; render();
  });

  fetch("data/melon.json?t=" + Date.now())
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) { db = d; render(); })
    .catch(function () { db = { songs: {}, charts: {} }; render(); });

  render();
})();
