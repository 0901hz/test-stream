(function () {
  var box = document.getElementById("videoList");
  var note = document.getElementById("videoNote");
  if (!box) return;

  var STEP = 100000000;
  var NEAR_SOON = 10000000;   // 다음 목표까지 1000만 회 이하로 남으면 "목표 임박"
  var TTL = 10 * 60 * 1000;
  var list = VIDEOS.filter(function (v) { return v.id; });

  function fmt(n) {
    if (n < 1e4) return n.toLocaleString("ko-KR");
    var eok = Math.floor(n / 1e8), man = Math.floor((n % 1e8) / 1e4);
    var s = "";
    if (eok) s += eok.toLocaleString("ko-KR") + "억 ";
    if (man || !eok) s += man.toLocaleString("ko-KR") + "만";
    return s.trim();
  }

  function goalOf(v, views) {
    return v.goal && v.goal > views ? v.goal : (Math.floor(views / STEP) + 1) * STEP;
  }

  function card(v, views, level) {
    if (views == null) {
      return '<a class="v-card" href="https://www.youtube.com/watch?v=' + v.id + '" target="_blank" rel="noopener">' +
        '<img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy">' +
        '<div class="v-body"><h3 class="v-title">' + v.title + '</h3><p class="v-date">' + (v.date || "") + '</p>' +
        '<p class="v-left">' + (failed ? "조회수를 불러오지 못했어요" : "조회수 불러오는 중...") + '</p></div></a>';
    }
    var goal = goalOf(v, views);
    var prev = Math.max(0, goal - STEP);
    var pct = Math.max(0, Math.min(100, ((views - prev) / (goal - prev)) * 100));
    return '<a class="v-card' + (level === 2 ? ' near' : level === 1 ? ' soon' : '') + '" href="https://www.youtube.com/watch?v=' + v.id + '" target="_blank" rel="noopener">' +
      '<img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy">' +
      '<div class="v-body">' +
        '<h3 class="v-title">' + (level === 2 ? '<span class="v-badge">곧 달성</span>' : level === 1 ? '<span class="v-badge soon">목표 임박</span>' : '') + v.title + '</h3>' +
        '<p class="v-date">' + (v.date || "") + '</p>' +
        (DAY[v.id] != null ? '<p class="v-day">24h <b>+' + fmt(DAY[v.id]) + '</b>회<small>' + DAY_LABEL + '</small></p>' : "") +
        '<p class="v-views">' + fmt(views) + '<small>회</small></p>' +
        '<p class="v-left"><b>' + fmt(goal) + '</b>까지 ' + fmt(goal - views) + ' 회 남음</p>' +
        '<div class="v-bar"><i style="--p:' + pct.toFixed(1) + '%"></i></div>' +
        '<p class="v-pct">' + pct.toFixed(1) + '%</p>' +
      '</div></a>';
  }

  function draw(stats, live) {
    lastStats = stats; lastLive = live;
    if (!list.length) { box.innerHTML = '<p class="v-empty">아직 등록된 영상이 없어요.</p>'; return; }
    var rows = list.map(function (v) {
      var n = stats && stats[v.id] != null ? stats[v.id] : null;
      return { v: v, n: n, left: n == null ? Infinity : goalOf(v, n) - n };
    });

    var byLeft = function (a, b) { return a.left - b.left; };
      var soon = rows.filter(function (r) { return r.left <= NEAR_SOON; }).sort(byLeft);
    var rest = rows.filter(function (r) { return r.left > NEAR_SOON; }).sort(function (a, b) { return (b.n || 0) - (a.n || 0); });
    var html = "";
    function part(title, arr, level) {
      if (!arr.length) return "";
      return '<h2 class="v-sec">' + title + '</h2>' + arr.map(function (r) { return card(r.v, r.n, level); }).join("");
    }
    html += part("목표 임박", soon, 1);
    html += part(soon.length ? "조회수 높은 순" : "", rest, 0).replace('<h2 class="v-sec"></h2>', "");
    box.innerHTML = html;
    if (note) note.textContent = live
      ? "조회수는 페이지를 연 시점의 유튜브 집계예요. 실제 숫자와 몇 분 차이가 날 수 있어요."
      : (failed ? "유튜브에서 조회수를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요." : "");
  }

  /* 하루 증가량: 봇이 매일 밤 저장한 data/youtube.json 에서 마지막 두 날짜의 차이를 계산해요 */
  var DAY = {}, DAY_LABEL = "", lastStats = null, lastLive = false;
  fetch("data/youtube.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (db) {
    Object.keys(db.videos || {}).forEach(function (id) {
      var d = db.videos[id].daily || {}, ks = Object.keys(d).sort();
      if (ks.length >= 2) { DAY[id] = d[ks[ks.length - 1]] - d[ks[ks.length - 2]]; DAY_LABEL = ks[ks.length - 1].slice(5).replace("-", "."); }
    });
    if (DAY_LABEL) DAY_LABEL = " (" + DAY_LABEL + ")";
    draw(lastStats, lastLive);
  }).catch(function () {});

  var failed = false;
  draw(null, false);
  if (typeof YT_API_KEY === "undefined" || !YT_API_KEY || !list.length) { failed = true; draw(null, false); return; }

  try {
    var c = JSON.parse(localStorage.getItem("yt-stats-v1") || "null");
    if (c && Date.now() - c.t < TTL && list.every(function (v) { return c.d[v.id] != null; })) { draw(c.d, true); return; }
  } catch (e) {}

  var url = "https://www.googleapis.com/youtube/v3/videos?part=statistics&id=" +
    list.map(function (v) { return v.id; }).join(",") + "&key=" + encodeURIComponent(YT_API_KEY);
  fetch(url).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.items) throw new Error("no items");
    var d = {};
    j.items.forEach(function (it) { d[it.id] = parseInt(it.statistics.viewCount, 10); });
    draw(d, true);
    try { localStorage.setItem("yt-stats-v1", JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
  }).catch(function () { failed = true; draw(null, false); });
})();
