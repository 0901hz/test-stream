(function () {
  var box = document.getElementById("maBox");
  var seg = document.getElementById("maSeg");
  var dateEl = document.getElementById("maDate");
  if (!box) return;

  var KEYS = ["top", "hot100", "genie", "bugs", "flo"];   // 실시간 탭
  var TITLE = { top: "TOP100", hot100: "HOT100", genie: "지니", bugs: "벅스", flo: "플로", day: "일간", week: "주간", month: "월간", year: "연간" };
  var db = null, view = "song", EXT = {};
  function bkey(t) { return String(t || "").toLowerCase().replace(/\s*[\(\[].*$/, "").replace(/\s+/g, " ").trim(); }

  function ar(a) { a = String(a == null ? "" : a).replace(/\s+/g, " ").trim(); var d = a.match(/^(.{2,}?)\s*\1$/); return d ? d[1].trim() : a; }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function chart(k) {
    var out = { ranks: {}, label: "", at: "" }, songs = db.songs || {};
    if (EXT[k] !== undefined) {   // 지니·벅스·플로: 멜론 곡과 제목으로 맞춰요
      var e = EXT[k] || {}, ix = {};
      out.at = e.checked || "";
      Object.keys(songs).forEach(function (id) { ix[bkey(songs[id].title)] = id; });
      (e.songs || []).forEach(function (r) { var id = ix[bkey(r.title)] || "x:" + bkey(r.title); if (!out.ranks[id]) out.ranks[id] = { rank: r.rank, title: r.title, artist: r.artist, img: r.img, prev: r.prev }; });
    } else if (k === "top") {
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
    return t ? +t[2] + "." + +t[3] + " " + t[4].slice(0, 2) + ":00 기준" : "";
  }

  var TAB = { top: "top", hot100: "hot", genie: "genie", bugs: "bugs", flo: "flo", day: "day" };
  function cell(k, r, chg, err) {
    return '<div class="ma-c' + (r ? " on" : "") + '"' + (TAB[k] ? ' data-tab="' + TAB[k] + '"' : "") + '><small>' + (k === "top" ? "멜론 TOP" : k === "hot100" ? "멜론 HOT" : TITLE[k]) + '</small>' +
      (r ? '<b>' + r.rank + '<i>위</i>' + (chg || "") + '</b>' : err ? '<b class="no err">ERROR</b>' : '<b class="no">-</b>') + '</div>';
  }

  function bySong(cs) {
    var songs = {};
    KEYS.forEach(function (k) {
      Object.keys(cs[k].ranks).forEach(function (id) {
        var r = cs[k].ranks[id], s = songs[id] || (songs[id] = { id: id, title: r.title, artist: ar(r.artist), r: {} });
        s.r[k] = r;
      });
    });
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
      return '<div class="ma-card" data-id="' + esc(s.id) + '" tabindex="0" role="button" aria-label="' + esc(s.title) + ' 순위 그래프 보기"><div class="ma-hd">' + coverOf(s) + '<div><h3>' + esc(s.title) + '</h3><p>' + esc(s.artist) + '</p></div></div><div class="ma-grid">' +
        KEYS.map(function (k) { var r = s.r[k]; return cell(k, r, r ? (cs[k].old ? '<span class="mc-chg" style="color:#8a8a92;font-size:.85em">1시 기준</span>' : chgOf(k, s.id, cs[k], r.rank) + pkOf(k, s.id, cs[k], r.rank)) : "", cs[k].err); }).join("") + '</div>' + dod(s, cs) + '</div>';
    }).join("");
  }


  // 동시간 대비: 오늘(지금) + 지난 5일 같은 시간 순위 (▲▼ 는 그때보다 지금 몇 계단 올랐는지)
  var HIX = {};
  function histOf(k, id, title) {
    if (EXT[k] !== undefined) {
      var e = EXT[k] || {}; if (!e.history) return null;
      if (e.history[title]) return e.history[title];
      if (!HIX[k]) { HIX[k] = {}; Object.keys(e.history).forEach(function (t) { HIX[k][bkey(t)] = e.history[t]; }); }
      return HIX[k][bkey(title)] || null;
    }
    if (k === "top") return (db.songs[id] || {}).history || null;
    if (k === "hot100") return (db.charts && db.charts.hot100 && db.charts.hot100.history && db.charts.hot100.history[id]) || null;
    return null;
  }
  function dod(s, cs) {
    var ref = String(db.checked || "").slice(0, 13); if (ref.length !== 13) return "";
    var d0 = new Date(ref.replace(" ", "T") + ":00:00Z"), WD = "일월화수목금토", rows = [];
    var hs = {}; KEYS.forEach(function (k) { hs[k] = histOf(k, s.id, s.title); });
    var cur = KEYS.map(function (k) { var r = s.r[k] && !cs[k].err ? s.r[k].rank : null; return r ? "<td>" + r + "</td>" : '<td class="n">–</td>'; }).join("");
    rows.push('<tr class="td"><th>오늘 <small>(' + WD[d0.getUTCDay()] + ")</small></th>" + cur + "</tr>");   // 맨 위: 지금 순위
    for (var i = 1; i <= 5; i++) {
      var dt = new Date(d0 - i * 864e5), key = dt.toISOString().slice(0, 13).replace("T", " "), any = false;
      var tds = KEYS.map(function (k) {
        var v = hs[k] && hs[k][key];
        if (typeof v !== "number") return '<td class="n">–</td>';
        any = true;
        var now = s.r[k] && !cs[k].err ? s.r[k].rank : null, d = now ? v - now : null;
        return "<td>" + v + (d == null ? "" : d > 0 ? '<i class="u">▲' + d + "</i>" : d < 0 ? '<i class="d">▼' + (-d) + "</i>" : "<i>–</i>") + "</td>";
      }).join("");
      if (any) rows.push("<tr><th>" + (i === 1 ? "어제" : (dt.getUTCMonth() + 1) + "." + dt.getUTCDate()) + " <small>(" + WD[dt.getUTCDay()] + ")</small></th>" + tds + "</tr>");
    }
    if (rows.length < 2) return "";
    return '<div class="ma-dod"><p>동시간 대비 <small>' + +ref.slice(11, 13) + "시 순위 · 지금과 비교</small></p><table><tr><td></td>" + KEYS.map(function (k) { return "<td>" + (k === "top" ? "TOP" : k === "hot100" ? "HOT" : TITLE[k]) + "</td>"; }).join("") + "</tr>" + rows.join("") + "</table></div>";
  }

  // 앨범 커버: 멜론 곡 정보 → 지니·벅스·플로 순위에 붙은 이미지 순서로 찾아요
  function coverOf(s) {
    var img = ((db.songs || {})[s.id] || {}).img || "";
    KEYS.forEach(function (k) { if (!img && s.r[k] && s.r[k].img) img = s.r[k].img; });
    return img ? '<img class="ma-cv" src="' + esc(img) + '" alt="" loading="lazy" onerror="this.remove()">' : "";
  }
  function prevDay(l) { var d = new Date(l + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
  function chgOf(k, id, ch, rank) {
    var p, now = String(db.checked || "").slice(0, 13);
    if (EXT[k] !== undefined) {
      var r0 = ch.ranks[id]; p = r0 ? r0.prev : undefined;
      if (p === 0 || p === "new") p = null;
    } else if (k === "top" || k === "hot100") {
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
    if (p === undefined || p === "") return "";
    if (p === null) return '<span class="mc-chg new">NEW</span>';
    var d2 = p - rank;
    return d2 > 0 ? '<span class="mc-chg up">▲' + d2 + '</span>' : d2 < 0 ? '<span class="mc-chg down">▼' + (-d2) + '</span>' : '<span class="mc-chg same">유지</span>';
  }

  // 피크 표시: 홈 카드와 같은 규칙 (지금까지 최고보다 높으면 피크, 떨어졌다가 최고와 같아지면 재피크, 그대로 유지면 없음)
  function hbest(h, now) { var v = Object.keys(h || {}).filter(function (x) { return x.slice(0, 13) < now; }).map(function (x) { return h[x]; }).filter(function (x) { return typeof x === "number"; }); return v.length ? Math.min.apply(null, v) : 0; }
  function hlast(h, now) { var ks = Object.keys(h || {}).filter(function (x) { return x.length === 13 && x < now; }).sort(); return ks.length ? h[ks[ks.length - 1]] : undefined; }
  function pkOf(k, id, ch, rank) {
    var h, now, p;
    if (EXT[k] !== undefined) {
      var e = EXT[k] || {}, r0 = ch.ranks[id];
      if (!e.history || !r0) return "";
      h = e.history[r0.title]; now = String(e.checked || "").slice(0, 13); p = r0.prev;
    } else if (k === "top" || k === "hot100") {
      now = String(db.checked || "").slice(0, 13);
      h = k === "top" ? (db.songs[id] || {}).history : db.charts && db.charts.hot100 && db.charts.hot100.history && db.charts.hot100.history[id];
      if (!h) return "";
      p = hlast(h, now);
    } else return "";
    var b = hbest(h, now);
    var t = !b || rank < b ? "피크" : rank === b && p != null && p > b ? "재피크" : "";
    return t ? '<em class="nc-pk ma-pk">' + t + "</em>" : "";
  }

  function byChart(cs) {
    return KEYS.map(function (k) {
      var ch = cs[k], ids = Object.keys(ch.ranks).sort(function (a, b) { return ch.ranks[a].rank - ch.ranks[b].rank; });
      var h = '<h3 class="rec-h">' + (EXT[k] !== undefined ? "" : "멜론 ") + TITLE[k] + ' <span class="lv-hint">' + esc(nice(k, ch) + (ch.old ? " · 2~6시는 벅스 집계 없음" : "")) + '</span></h3>';
      if (ch.err) return h + '<p class="lv-empty"><b class="ma-err">ERROR</b> 아직 이번 시간 차트를 못 가져왔어요.</p>';
      if (!ids.length) return h + '<p class="lv-empty">차트에 오른 곡이 없어요.</p>';
      var like = k === "top";
      return h + '<div class="mc-list' + (like ? "" : " nolike") + '"><div class="mc-hd"><span class="h-rk">순위</span><span class="h-tx">곡정보</span><span class="h-al">앨범</span>' + (like ? '<span class="h-lk">좋아요</span>' : "") + '</div>' + ids.map(function (id) {
        var r = ch.ranks[id], s = (db.songs || {})[id] || {}, img = r.img || s.img || "";
        return '<div class="mc-row" data-id="' + esc(id) + '"' + (TAB[k] ? ' data-tab="' + TAB[k] + '"' : "") + ' tabindex="0" role="button" aria-label="' + esc(r.title) + ' 순위 기록 보기">' +
          '<span class="mc-rk">' + r.rank + '</span><span class="mc-cg">' + chgOf(k, id, ch, r.rank) + pkOf(k, id, ch, r.rank) + '</span>' +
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
    // 지니·벅스·플로가 아직 이번 시간 차트를 못 가져왔으면 그 차트는 ERROR (홈과 같아요)
    var hr = function (x) { return String(x || "").slice(0, 13); }, ref = hr(db.checked);
    KEYS.forEach(function (k) { if (EXT[k] !== undefined && hr(cs[k].at) > ref) ref = hr(cs[k].at); });
    var rh = +ref.slice(11, 13);
    KEYS.forEach(function (k) {
      if (EXT[k] === undefined) return;
      var at = hr(cs[k].at);
      if (k === "bugs" && at && at < ref && rh >= 2 && rh <= 6 && at >= ref.slice(0, 11) + "01") { cs[k].old = true; return; }   // 벅스는 2~6시 실시간 차트가 없어요 → 1시 순위
      if (!at || at < ref) { cs[k].err = true; cs[k].ranks = {}; }
    });
    box.innerHTML = (view === "song" ? bySong(cs) : byChart(cs));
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

  ["genie", "bugs", "flo"].forEach(function (k) {
    EXT[k] = null;
    fetch("data/" + k + ".json?t=" + Date.now()).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { EXT[k] = d || {}; if (db) render(); }).catch(function () {});
  });
  fetch("data/melon.json?t=" + Date.now())
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) { db = d; render(); })
    .catch(function () { db = { songs: {}, charts: {} }; render(); });

  render();
})();
