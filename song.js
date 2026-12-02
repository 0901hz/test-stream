/* song.js : 곡 페이지(song.html#seven). 내용은 song-data.js 의 SONGS 에서 가져와요. */
(function () {
  var body = document.getElementById("sgBody");
  if (!body || typeof SONGS === "undefined") return;
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(n) { return Number(n).toLocaleString("ko-KR"); }
  function kr(n) { var e = Math.floor(n / 1e8), m = Math.floor((n % 1e8) / 1e4); return (e ? e + "억" : "") + (m ? (e ? " " : "") + fmt(m) + "만" : "") || fmt(n); }
  function day(d) { var p = d.split(".").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }

  function render() {
    var id = location.hash.replace("#", "") || Object.keys(SONGS)[0], s = SONGS[id];
    if (!s) { body.innerHTML = '<p class="sg-empty">아직 정리된 곡 기록이 없어요.</p>'; return; }
    document.getElementById("sgTitle").textContent = s.title;
    document.getElementById("sgSub").textContent = "발매 " + s.release + " · 차트 기록과 달성 기록을 모았어요.";
    document.title = s.title + " 곡 기록 - 정국 음원정보팀";

    /* 1. 요약: 순위 칸 + 스포티파이 · 유튜브 누적(봇 데이터로 채워요) */
    var sum = s.summary.map(function (x) { return '<div class="sg-sc"><small>' + esc(x[0]) + '</small><b class="g">' + esc(x[1]) + "</b><span>" + esc(x[2]) + "</span></div>"; }).join("") +
      (s.spotify ? '<div class="sg-sc"><small>스포티파이 누적</small><b id="sgSp">…</b><span id="sgSpD">매일 자동 갱신</span></div>' : "") +
      (s.yt ? '<div class="sg-sc"><small>유튜브 MV 누적</small><b id="sgYt">…</b><span id="sgYtD">매일 자동 갱신</span></div>' : "");

    /* 2. 음원 차트 최고 순위 */
    function svc(b) {
      return '<div class="sg-sv' + (b.first ? "" : " more") + '" data-svc="' + esc(b.svc) + '"><p><i style="background:' + b.c + '"></i>' + esc(b.svc) + "</p><div>" +
        b.ranks.map(function (r) { return '<span class="sg-pl' + (r[1] === 1 ? " f" : "") + '">' + esc(r[0]) + " " + r[1] + "위</span>"; }).join("") + "</div></div>";
    }
    var hasMore = s.best.some(function (b) { return !b.first; });

    /* 4. 스포티파이 달성 */
    var sp = (s.spotifyMs || []).map(function (m, i) {
      return '<div class="sg-mi' + (m[3] ? " k" : "") + (i >= 10 ? " more" : "") + '" title="' + esc(m[2]) + '"><b>' + m[0] + "억</b><small>" + Math.round((day(m[2]) - day(s.release)) / 864e5) + "일</small></div>";
    }).join("");

    /* 5. 유튜브 달성 (사진 카드) */
    var rel = day(s.release), prevD = rel;
    var yt = (s.youtubeMs || []).map(function (m, i) {
      var d = day(m[1]), gap = Math.round((d - prevD) / 864e5), txt = i ? "+" + gap + "일" : "공개 " + Math.round((d - rel) / 864e5) + "일";
      prevD = d;
      return '<div class="sg-yc"><div class="sg-yp">' + (m[2] ? '<img src="' + esc(m[2]) + '" alt="" loading="lazy" onerror="this.remove()">' : "") + "<span>" + m[0] + "억</span></div>" +
        "<p><b>" + m[0] + "억 뷰 달성</b><small>" + esc(m[1]) + "</small><em>" + txt + "</em></p></div>";
    }).join("");

    /* 6. 주요 순간: 알약 + 위쪽 요약(누르면 거르기) */
    var KINDS = ["최초", "최단", "최다", "1위", "기네스"];
    var mo = (s.moments || []).map(function (m, i) {
      var n = Math.round((day(m[0]) - rel) / 864e5), tags = m[3] || [];
      var kinds = KINDS.filter(function (k) { return tags.some(function (t) { return t.indexOf(k) > -1; }); });
      return '<li class="' + (m[2] ? "k" : "") + (i >= (s.show || 99) ? " more" : "") + '" data-k="' + kinds.join(" ") + '"><small>' + esc(m[0]) + " · " + (n ? n + "일" : "발매일") + "</small><p>" + esc(m[1]) + "</p>" +
        (tags.length ? '<div class="sg-tags">' + tags.map(function (t) { return '<span class="sg-pl">' + esc(t) + "</span>"; }).join("") + "</div>" : "") + "</li>";
    }).join("");
    var cnt = KINDS.map(function (k) {
      var c = (s.moments || []).filter(function (m) { return (m[3] || []).some(function (t) { return t.indexOf(k) > -1; }); }).length;
      return c ? '<button type="button" data-f="' + k + '">' + k + " <b>" + c + "</b></button>" : "";
    }).join("");
    var moHead = cnt ? '<div class="sg-mf"><button type="button" data-f="" class="on">전체</button>' + cnt + "</div>" : "";

    body.innerHTML =
      '<div class="sg-sum">' + sum + "</div>" +
      '<section class="sg-sec" data-open="0"><h3>음원 차트 최고 순위</h3><div class="sg-svc">' + s.best.map(svc).join("") + "</div>" +
        (hasMore ? '<button type="button" class="sg-more">나머지 서비스 더 보기 ⌄</button>' : "") + "</section>" +
      (sp ? '<section class="sg-sec" data-open="0"><h3>스포티파이 달성 기록 <small>발매 며칠 만인지</small></h3><div class="sg-ms">' + sp + "</div>" +
        (s.spotifyMs.length > 10 ? '<button type="button" class="sg-more">모두 보기 ⌄</button>' : "") + "</section>" : "") +
      (yt ? '<section class="sg-sec"><h3>유튜브 달성 기록</h3><div class="sg-yt">' + yt + "</div></section>" : "") +
      (mo ? '<section class="sg-sec" data-open="0"><h3>주요 순간</h3>' + moHead + '<ul class="sg-tl">' + mo + "</ul>" +
        ((s.moments || []).length > (s.show || 99) ? '<button type="button" class="sg-more">전체 보기 ⌄</button>' : "") + "</section>" : "");

    fillLive(s);
  }

  /* 누적 숫자: 스포티파이(data/streams.json) · 유튜브(data/youtube.json) */
  function fillLive(s) {
    if (s.spotify) fetch("data/streams.json").then(function (r) { return r.json(); }).then(function (db) {
      var a = db["6HaGTQPmzraVmaVxvz6EUc"], song = Object.values(a.songs).filter(function (x) { return x.title.replace(/\s*[\(\[].*$/, "").trim() === s.spotify; }).sort(function (x, y) { return y.streams - x.streams; })[0];
      if (!song) return;
      document.getElementById("sgSp").textContent = kr(song.streams);
      document.getElementById("sgSpD").textContent = "어제 +" + fmt(song.daily);
      /* 봇이 모은 나라별 최고 순위(kworb) 중, 직접 적은 칸에 없는 것만 덧붙여요 */
      var box = body.querySelector('.sg-sv[data-svc="스포티파이"] div');
      if (box && song.peaks && !box.querySelector(".auto")) {
        var have = box.textContent;
        [["daily", "일간"], ["weekly", "주간"]].forEach(function (k) {
          var p = song.peaks[k[0]] || {};
          [["US", "미국"], ["JP", "일본"], ["GB", "영국"]].forEach(function (c) {
            var r = p[c[0]], nm = c[1] + " " + k[1];
            if (!r || have.indexOf(nm) > -1) return;
            box.insertAdjacentHTML("beforeend", '<span class="sg-pl auto' + (r === 1 ? " f" : "") + '">' + nm + " " + r + "위</span>");
          });
        });
        /* 나라끼리 모으고(글로벌 → 한국 → 미국 → 일본 → 영국), 같은 나라는 일간 → 주간 순서로 */
        var ORD = ["글로벌", "한국", "미국", "일본", "영국"], rank = function (el) {
          var t = el.textContent, c = ORD.findIndex(function (o) { return t.indexOf(o) === 0; });
          return (c < 0 ? 9 : c) * 10 + (t.indexOf("주간") > -1 ? 1 : 0);
        };
        [].slice.call(box.children).sort(function (a, b) { return rank(a) - rank(b); }).forEach(function (el) { box.appendChild(el); });
      }
    }).catch(function () {});
    if (s.yt) fetch("data/youtube.json").then(function (r) { return r.json(); }).then(function (db) {
      var d = ((db.videos || {})[s.yt] || {}).daily || {}, ks = Object.keys(d).sort();
      if (!ks.length) return;
      document.getElementById("sgYt").textContent = kr(d[ks[ks.length - 1]]);
      document.getElementById("sgYtD").textContent = ks.length > 1 ? "24h +" + fmt(d[ks[ks.length - 1]] - d[ks[ks.length - 2]]) : "기준 " + ks[ks.length - 1].replace(/-/g, ".");
    }).catch(function () {});
  }

  body.addEventListener("click", function (e) {
    var f = e.target.closest(".sg-mf button");
    if (f) {
      var sec2 = f.closest(".sg-sec"), k = f.dataset.f;
      [].forEach.call(f.parentNode.children, function (b) { b.classList.toggle("on", b === f); });
      sec2.classList.toggle("filtered", !!k);
      [].forEach.call(sec2.querySelectorAll(".sg-tl li"), function (li) { li.hidden = !!k && (" " + li.dataset.k + " ").indexOf(" " + k + " ") < 0; });
      return;
    }
    var m = e.target.closest(".sg-more");
    if (m) { var sec = m.closest(".sg-sec"), open = sec.dataset.open !== "1"; sec.dataset.open = open ? "1" : "0"; m.textContent = m.textContent.replace(open ? "⌄" : "⌃", open ? "⌃" : "⌄"); return; }
  });
  window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });
  render();
})();
