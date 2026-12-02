(function () {
  var box = document.getElementById("recLive");
  if (!box) return;
  window.stDates = window.stDates || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function done() { if (window.stRender) window.stRender(); }

  var css = [
    ".lv-row[data-id]{cursor:pointer}",
    ".dt-tabs{display:flex;gap:6px;margin:14px 0 2px;flex-wrap:wrap}",
    ".dt-tabs button{padding:7px 15px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:transparent;color:#cfd3dd;font:inherit;font-size:13px;font-weight:700;cursor:pointer}",
    ".dt-tabs button.on{background:#6fb1ff;border-color:#6fb1ff;color:#0b0b0d}",
    ".dt-pane[hidden]{display:none}",
    ".lv-row[data-id]:hover,.lv-row[data-id]:focus-visible{border-color:#6f9be8;outline:none}",
    ".dt-ov{position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px}",
    ".dt-box{position:relative;width:100%;max-width:760px;max-height:90vh;overflow:auto;background:#141416;color:#e8ecf5;border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:22px 20px}",
    ".dt-x{position:absolute;top:10px;right:12px;background:none;border:0;color:#9a9aa2;font-size:28px;line-height:1;cursor:pointer}",
    ".dt-box h3{margin:0 32px 4px 0;font-size:20px}",
    ".dt-sub{margin:0 0 16px;color:#9a9aa2;font-size:14px}",
    ".dt-box h4{margin:20px 0 8px;font-size:15px;color:#cfcfd4}",
    ".dt-svg{width:100%;height:auto;display:block}",
    ".dt-wrap{position:relative}.dt-hit{cursor:pointer}",
    ".dt-tb.dt-day{min-width:0;width:auto;table-layout:auto}.dt-tb.dt-day th,.dt-tb.dt-day td{min-width:44px}",
    ".dt-tip{position:absolute;margin:0;padding:4px 10px;font-size:12px;font-weight:700;color:#0b0b0d;background:#6fb1ff;border-radius:99px;white-space:nowrap;pointer-events:none;transform:translate(-50%,-130%)}",
    ".dt-lg{display:flex;gap:14px;margin:0 0 6px;font-size:12px;color:#9a9aa2}.dt-lg span{display:flex;align-items:center;gap:5px}.dt-lg i{display:block;width:14px;height:3px;border-radius:2px;background:#6fb1ff}.dt-lg i.y{height:2px;background:rgba(255,255,255,.4)}",
    ".dt-empty,.dt-note{color:#9a9aa2;font-size:13px;margin:8px 0}",
    ".dt-scroll{overflow-x:auto}",
    ".dt-tb{border-collapse:collapse;font-size:12px;min-width:920px;width:100%;table-layout:fixed}.dt-tb tr>:first-child{width:52px}",
    ".dt-tb th,.dt-tb td{border:1px solid rgba(255,255,255,.1);padding:5px 4px;text-align:center;white-space:nowrap}",
    ".dt-tb th{background:rgba(255,255,255,.06);color:#9a9aa2;font-weight:600}",
    ".dt-tb td.r1{background:#f5e84a;color:#222;font-weight:700}",
    ".dt-tb td.r2{background:#f2b840;color:#222;font-weight:700}",
    ".dt-tb td.r3{background:#e9cfa0;color:#222}",
    ".dt-tb td.r4{background:#4a4a52;color:#fff}",
    ".dt-tb td.r5{background:#26262a;color:#d0d0d6}",
    ".dt-tb td.out{color:#5c5c63}",

    ".lv-chg{display:block;margin-top:2px;font-size:11px;font-weight:800;letter-spacing:0}",
    ".lv-chg.up{color:#ff6b6b}.lv-chg.down{color:#6fb1ff}.lv-chg.same{color:#808088}.lv-chg.new{color:#f2b840}",
    ".dt-sub .lv-chg{display:inline;margin:0 0 0 6px;font-size:13px}",
    ".lv-row{grid-template-columns:48px 52px minmax(0,1fr) auto}.lv-th{width:48px;height:48px;border-radius:4px;object-fit:cover;background:#2a2a2f;display:block}.lv-no{text-align:center;line-height:1.1}.lv-no small{display:none}",
  ].join("\n");
  var stEl = document.createElement("style"); stEl.textContent = css; document.head.appendChild(stEl);

  function topRank(s) {
    var base = String(s.title || "").replace(/\s+-\s+.*$/, "");
    var r = ((window.RECORDS || {}).charted || []).filter(function (x) { return x.title === base; })[0];
    var p = s.peak ? s.peak.rank : null;
    if (r && r.hot && (p == null || r.hot < p)) return { rank: r.hot, at: "" };
    return s.peak ? { rank: p, at: s.peak.at } : { rank: "-", at: "" };
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function keyOf(d) { return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()) + " " + pad(d.getUTCHours()); }
  function dateOf(k) { return new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10), +k.slice(11, 13))); }
  function hourHistory(s) {
    var h = {}, src = s.history || {};
    Object.keys(src).forEach(function (k) { if (k.length === 13) h[k] = src[k]; });
    var fill = (window.MELON_FILL || {})[s.id] || {};
    Object.keys(fill).forEach(function (k) { if (h[k] == null) h[k] = fill[k]; });
    var st = window.MELON_START || "";
    if (st) Object.keys(h).forEach(function (k) { if (k < st) delete h[k]; });
    return h;
  }

  function change(s) {
    if (!s.rank) return "";
    var h = hourHistory(s);
    var prevKeys = Object.keys(h).filter(function (k) { return k < NOW; }).sort();
    if (!prevKeys.length) return "";
    var prev = h[prevKeys[prevKeys.length - 1]];
    if (prev === null) return '<span class="lv-chg new">NEW</span>';
    var d = prev - s.rank;
    if (d > 0) return '<span class="lv-chg up" title="직전 기록 대비">▲' + d + "</span>";
    if (d < 0) return '<span class="lv-chg down" title="직전 기록 대비">▼' + (-d) + "</span>";
    return '<span class="lv-chg same" title="직전 기록 대비">–</span>';
  }

  /* cmp: 비교할 날짜 "YYYY-MM-DD" (없으면 비교 선 없음) */
  function cmpName(cmp, day) {
    if (!cmp) return "";
    var n = Math.round((dateOf(day + " 00") - dateOf(cmp + " 00")) / 864e5), md = cmp.slice(5, 7) + "." + cmp.slice(8, 10);
    return n === 1 ? "어제 " + md : n === 7 ? "1주 전 " + md : md;
  }
  function chart(h, end, cmp, opt) {
    opt = opt || {};
    var nowH = +end.slice(11, 13), day = end.slice(0, 10), today = [], yest = [], cn = cmpName(cmp, day);
    for (var hh = 0; hh < 24; hh++) {
      var kt = day + " " + pad(hh);
      var ky = cmp ? cmp + " " + pad(hh) : "";
      today.push({ k: kt, r: hh <= nowH ? h[kt] : null });
      yest.push({ k: ky, r: ky ? h[ky] : undefined });
    }
    var vals = today.concat(yest).map(function (p) { return p.r; }).filter(function (r) { return typeof r === "number"; });
    if (!vals.length) return '<p class="dt-empty">오늘' + (cn ? "과 " + cn : "") + " " + (opt.name || "TOP 100") + "에 오른 기록이 아직 없어요.</p>";
    /* 세로축: 딱 떨어지는 숫자(1·2·5·10·20·25 단위)로 눈금을 3~6개 잡아요 */
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), span = Math.max(mx - mn, 4);
    var step = [1, 2, 5, 10, 20, 25].filter(function (x) { return span / x <= 4; })[0] || 25;
    var lo = Math.max(step === 1 ? 1 : 0, Math.floor((mn - 1) / step) * step), hi = Math.min(100, Math.ceil((mx + 1) / step) * step);
    if (lo < 1) lo = 1;
    var ticks = []; for (var tk = Math.ceil(lo / step) * step; tk <= hi; tk += step) if (tk >= 1) ticks.push(tk);
    if (ticks[0] !== lo) ticks.unshift(lo);
    var W = 600, H = 256, L = 38, R = 12, T = 34, B = 42;
    function X(i) { return L + i / 23 * (W - L - R); }
    function Y(r) { return T + (r - lo) / (hi - lo) * (H - T - B); }
    function fz(i) { return opt.freeze !== false && i >= 1 && i <= 7; }
    var svg = '<svg class="dt-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="시간별 순위 추이">';
    ticks.forEach(function (r) {
      svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(r) + '" y2="' + Y(r) + '" stroke="rgba(255,255,255,.12)"/>' +
             '<text x="' + (L - 6) + '" y="' + (Y(r) + 4) + '" text-anchor="end" font-size="11" fill="#9a9aa2">' + r + "위</text>";
    });
    /* 아래 시간 글씨: 0·6·12·18·23시. 0시와 12시에는 세로 점선 */
    [0, 6, 12, 18, 23].forEach(function (i) {
      svg += '<text x="' + X(i).toFixed(1) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="11" fill="#9a9aa2">' + i + "시</text>";
      if (i === 0 || i === 12) svg += '<line x1="' + X(i).toFixed(1) + '" x2="' + X(i).toFixed(1) + '" y1="' + T + '" y2="' + (H - B + 4) + '" stroke="rgba(255,255,255,' + (i === 0 ? ".25" : ".14") + ')" stroke-dasharray="2 4"/>';
    });
    svg += '<text x="' + X(0).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#dcdce1">' + day.slice(5, 7) + "." + day.slice(8, 10) + "</text>";
    /* 프리징 구간(01~07시): 두 날 공통이라 한 번만 */
    var fx1 = X(1), fx2 = X(7);
    if (opt.freeze !== false) svg += '<rect x="' + fx1.toFixed(1) + '" y="' + T + '" width="' + (fx2 - fx1).toFixed(1) + '" height="' + (H - T - B) + '" fill="rgba(255,255,255,.05)"/>' +
           '<text x="' + ((fx1 + fx2) / 2).toFixed(1) + '" y="' + (T + 16) + '" text-anchor="middle" font-size="11" fill="#9a9aa2">차트 프리징 01~07시</text>';
    function lines(arr, color, w, gapColor) {
      var out = "", on = [];
      arr.forEach(function (p, i) { if (typeof p.r === "number") on.push({ i: i, r: p.r }); });
      on.forEach(function (p, j) {
        if (!j) return;
        var q = on[j - 1]; if (p.i - q.i > 1) return;
        var gap = fz(q.i) || fz(p.i);
        if (gap && !gapColor) return;
        out += '<line x1="' + X(q.i).toFixed(1) + '" y1="' + Y(q.r).toFixed(1) + '" x2="' + X(p.i).toFixed(1) + '" y2="' + Y(p.r).toFixed(1) + '" stroke="' + (gap ? gapColor : color) + '" stroke-width="' + w + '"' + (gap ? ' stroke-dasharray="4 5"' : "") + ' stroke-linecap="round" stroke-linejoin="round"/>';
      });
      return out;
    }
    /* 비교하는 날: 회색 얇은 선 (점 없음, 누르면 순위만 보여요). 프리징 구간은 회색 점선으로 이어요 */
    svg += lines(yest, "rgba(255,255,255,.32)", 1.8, "rgba(255,255,255,.22)");
    /* 오늘: 파란 선과 점, 프리징 구간은 파란 점선 */
    svg += lines(today, "#6fb1ff", 2.5, "#6fb1ff");
    var on = [];
    today.forEach(function (p, i) { if (typeof p.r === "number") on.push({ i: i, r: p.r }); });
    yest.forEach(function (p, i) {
      if (typeof p.r !== "number" || fz(i)) return;
      svg += '<circle class="dt-hit" cx="' + X(i).toFixed(1) + '" cy="' + Y(p.r).toFixed(1) + '" r="9" fill="transparent" data-t="' + cn + " " + i + "시 · " + p.r + '위"/>';
    });
    on.forEach(function (p, j) {
      var last = j === on.length - 1, yr = yest[p.i].r;
      svg += '<circle cx="' + X(p.i).toFixed(1) + '" cy="' + Y(p.r).toFixed(1) + '" r="' + (last ? 5 : 3) + '" fill="' + "#6fb1ff" + '" stroke="#0b0b0d" stroke-width="1.5"/>';
      svg += '<circle class="dt-hit" cx="' + X(p.i).toFixed(1) + '" cy="' + Y(p.r).toFixed(1) + '" r="10" fill="transparent" data-t="오늘 ' + p.i + "시 · " + p.r + "위" + (typeof yr === "number" ? " (" + cn + " " + yr + "위)" : "") + '"/>';
    });
    var lg = '<p class="dt-lg"><span><i></i>오늘 ' + day.slice(5, 7) + "." + day.slice(8, 10) + "</span>" + (cn ? '<span><i class="y"></i>' + cn + "</span>" : "") + "</p>";
    if (!on.length) return lg + svg + "</svg>";
    return '<div class="dt-wrap">' + lg + svg + '</svg><p class="dt-tip" hidden></p></div>';
  }

  /* 일간 순위 그래프: 최근 14일, 일간 TOP100 밖이면 선이 끊겨요 */
  function dayChart(s) {
    var d = s.daily || {}, ks = Object.keys(d).sort().slice(-14);
    var vals = ks.map(function (k) { return d[k]; }).filter(function (r) { return typeof r === "number"; });
    if (!vals.length) return '<p class="dt-empty">일간 TOP 100에 오른 기록이 아직 없어요.</p>';
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), span = Math.max(mx - mn, 4);
    var step = [1, 2, 5, 10, 20, 25].filter(function (x) { return span / x <= 4; })[0] || 25;
    var lo = Math.max(1, Math.floor((mn - 1) / step) * step), hi = Math.min(100, Math.ceil((mx + 1) / step) * step);
    if (hi <= lo) hi = lo + step;
    var ticks = []; for (var tk = Math.ceil(lo / step) * step; tk <= hi; tk += step) if (tk >= 1) ticks.push(tk);
    if (ticks[0] !== lo) ticks.unshift(lo);
    var W = 600, H = 230, L = 38, R = 14, T = 20, B = 36, n = ks.length;
    function X(i) { return n > 1 ? L + i / (n - 1) * (W - L - R) : (L + W - R) / 2; }
    function Y(r) { return T + (r - lo) / (hi - lo) * (H - T - B); }
    var svg = '<svg class="dt-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="일간 순위 추이">';
    ticks.forEach(function (r) {
      svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(r).toFixed(1) + '" y2="' + Y(r).toFixed(1) + '" stroke="rgba(255,255,255,.12)"/>' +
             '<text x="' + (L - 6) + '" y="' + (Y(r) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#9a9aa2">' + r + "위</text>";
    });
    var every = n > 8 ? 2 : 1;
    ks.forEach(function (k, i) {
      if (i % every === 0 || i === n - 1) svg += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" fill="#9a9aa2">' + +k.slice(5, 7) + "/" + +k.slice(8, 10) + "</text>";
    });
    var prev = null;
    ks.forEach(function (k, i) {
      var r = d[k];
      if (typeof r === "number" && prev !== null) svg += '<line x1="' + X(prev.i).toFixed(1) + '" y1="' + Y(prev.r).toFixed(1) + '" x2="' + X(i).toFixed(1) + '" y2="' + Y(r).toFixed(1) + '" stroke="#6fb1ff" stroke-width="2.5"/>';
      prev = typeof r === "number" ? { i: i, r: r } : null;
    });
    ks.forEach(function (k, i) {
      var r = d[k]; if (typeof r !== "number") return;
      var last = i === n - 1;
      svg += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(r).toFixed(1) + '" r="' + (last ? 5 : 3.5) + '" fill="#6fb1ff" stroke="#0b0b0d" stroke-width="1.5"/>' +
             '<circle class="dt-hit" cx="' + X(i).toFixed(1) + '" cy="' + Y(r).toFixed(1) + '" r="11" fill="transparent" data-t="' + +k.slice(5, 7) + "/" + +k.slice(8, 10) + " · " + r + '위"/>';
    });
    return '<div class="dt-wrap">' + svg + '</svg><p class="dt-tip" hidden></p></div>';
  }
  /* HOT100: 곡 하나의 시간별 기록 (봇이 db.charts.hot100.history 에 쌓아요) */
  function hotHour(id) {
    var src = ((((DB || {}).charts || {}).hot100 || {}).history || {})[id] || {}, h = {};
    Object.keys(src).forEach(function (k) { if (k.length === 13) h[k] = src[k]; });
    return h;
  }
  function hotNow(id) {
    var it = (((((DB || {}).charts || {}).hot100 || {}).periods || {}).latest || {})[id];
    return it ? it.rank : null;
  }
  function daily(s) {
    var d = s.daily || {}, ks = Object.keys(d).sort().reverse().slice(0, 14);
    if (!ks.length) return "";
    return "<h4>일간 순위</h4><div class=\"dt-scroll\"><table class=\"dt-tb dt-day\" style=\"table-layout:fixed;width:" + (ks.length * 50) + "px\"><colgroup>" + ks.map(function () { return '<col style="width:50px">'; }).join("") + "</colgroup><tr>" +
      ks.map(function (k) { return "<th>" + k.slice(5, 7) + "/" + k.slice(8, 10) + "</th>"; }).join("") + "</tr><tr>" +
      ks.map(function (k) { return d[k] == null ? '<td class="out">–</td>' : "<td>" + d[k] + "</td>"; }).join("") + "</tr></table></div>" +
      "";
  }
  function table(h) {
    var keys = Object.keys(h).sort();
    if (!keys.length) return '<p class="dt-empty">시간별 기록은 자동 수집이 시작되면 쌓여요.</p>';
    var days = {};
    keys.forEach(function (k) { var d = k.slice(0, 10); (days[d] = days[d] || {})[+k.slice(11, 13)] = h[k]; });
    var curDay = NOW ? NOW.slice(0, 10) : "", curH = NOW ? +NOW.slice(11, 13) : -1;
    var order = Object.keys(days).sort().reverse().slice(0, 8);   /* 오늘부터 8일 (1주 전 같은 요일까지) */
    var best = null, bestAt = "";
    keys.forEach(function (k) { var r = h[k]; if (typeof r === "number" && (best === null || r < best)) { best = r; bestAt = k; } });
    function fz(hh) { return hh >= 1 && hh <= 7; }
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function cls(r, d, hh, skipFz) {
      var c = [];
      if (r === null) c.push("out");
      else if (r !== undefined) c.push(r === 1 ? "r1" : r <= 3 ? "r2" : r <= 10 ? "r3" : r <= 50 ? "r4" : "r5");
      if (!skipFz && fz(hh)) c.push("fz");
      if (d === curDay && hh === curH) c.push("now");
      if (bestAt && bestAt === d + " " + pad(hh)) c.push("best");
      return c.length ? ' class="' + c.join(" ") + '"' : "";
    }
    function val(r) { return r === undefined ? "" : r === null ? "–" : r; }
    function md(d) { return d.slice(5).replace("-", "/"); }
    var hh;

    var legend = '<p class="dt-legend"><span><i></i>기록 없음</span><span><i>–</i>차트 밖</span><span><i class="fz"></i>프리징 구간 (01~07시)</span>' +
      (best !== null ? '<span><i class="best"></i>최고 순위 ' + best + "위</span>" : "") + "</p>";

    var head = "<tr><th>날짜</th>";
    for (hh = 0; hh < 24; hh++) {
      var hc = (fz(hh) ? "fz " : "") + (hh === curH ? "cur" : "");
      head += "<th" + (hc.trim() ? ' class="' + hc.trim() + '"' : "") + ">" + hh + "시</th>";
    }
    var rows = order.map(function (d) {
      var tr = '<tr data-day="' + d + '"><th class="dt-pick' + (d === curDay ? " today" : "") + '" title="눌러서 그래프와 비교">' + md(d) + "</th>";
      for (hh = 0; hh < 24; hh++) { var r = days[d][hh]; tr += "<td" + cls(r, d, hh) + ">" + val(r) + "</td>"; }
      return tr + "</tr>";
    }).join("");

    /* 폰: 날짜 알약(최근 8일) + 하루를 8칸×3줄 격자로 */
    var vd = order;
    var pills = '<div class="hg-pills">' + vd.map(function (d, i) {
      return '<button type="button" class="hg-pill' + (i ? "" : " on") + '" data-i="' + i + '" data-day="' + d + '">' + md(d) + (d === curDay ? " 오늘" : "") + "</button>";
    }).join("") + "</div>";
    var grids = vd.map(function (d, i) {
      var cells = "";
      for (hh = 0; hh < 24; hh++) {
        var r = days[d][hh], v = val(r);
        var yd = keyOf(new Date(dateOf(d + " 00").getTime() - 86400000)).slice(0, 10), y = (days[yd] || {})[hh], cmp = "";
        if (typeof r === "number" && typeof y === "number") cmp = y > r ? '<u class="up">▲' + (y - r) + "</u>" : y < r ? '<u class="dn">▼' + (r - y) + "</u>" : "<u>–</u>";
        else if (typeof r === "number" && y === null) cmp = '<u class="nw">NEW</u>';
        cells += "<div" + cls(r, d, hh).replace('class="', 'class="hc ').replace(/^$/, ' class="hc"') + "><small>" + hh + "시</small><b>" + (v === "" ? "&nbsp;" : v) + "</b>" + (cmp || "<u>&nbsp;</u>") + "</div>";
      }
      return '<div class="hg"' + (i ? " hidden" : "") + ">" + cells + "</div>";
    }).join("");
    return legend +
      '<div class="dt-scroll dt-h"><table class="dt-tb">' + head + "</tr>" + rows + "</table></div>" +
      '<div class="dt-vert">' + pills + grids + '<p class="hg-note">▲▼ 어제 같은 시간 대비</p></div>';
  }

  var SONGS = {}, NOW = "", DB = null;
  var ov = null;
  function close() {
    if (ov) { ov.remove(); ov = null; document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); }
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  function open(id, tab) {
    var s = SONGS[id]; if (!s) return;
    var h = hourHistory(s), hh = hotHour(id), hn = hotNow(id);
    var hasTop = Object.keys(h).length > 0, hasHot = Object.keys(hh).length > 0 || hn != null, hasDay = Object.keys(s.daily || {}).length > 0;
    if (tab !== "top" && tab !== "hot" && tab !== "day") tab = hasTop || s.rank ? "top" : hasHot ? "hot" : hasDay ? "day" : "top";
    close();
    ov = document.createElement("div"); ov.className = "dt-ov";
    ov.innerHTML = '<div class="dt-box" role="dialog" aria-modal="true" aria-label="' + esc(s.title) + ' 상세 기록">' +
      '<button class="dt-x" type="button" aria-label="닫기">×</button>' +
      "<h3>" + esc(s.title) + "</h3>" +
      '<p class="dt-sub">' + esc(s.artist) + " · " + (s.rank ? "현재 " + s.rank + "위" : "현재 차트 밖") + change(s) + "</p>" +
      '<div class="dt-tabs" role="tablist" aria-label="차트 선택">' +
        '<button type="button" role="tab" data-t="top">TOP100</button>' +
        '<button type="button" role="tab" data-t="hot">HOT100</button>' +
        '<button type="button" role="tab" data-t="day">일간</button></div>' +
      '<div class="dt-pane" data-p="top">' +
        "<h4>시간별 TOP100 추이</h4>" +
        '<div class="dt-cp"><small>비교</small><span>아래 표의 날짜를 누르면 그날과 비교해요</span></div>' +
        '<div id="dtChart">' + chart(h, NOW, agoDay(1)) + "</div>" +
        "<h4>시간별 순위</h4>" + table(h) +
        "</div>" +
      '<div class="dt-pane" data-p="hot" hidden>' +
        "<h4>시간별 HOT100 추이</h4>" +
        '<p class="dt-sub">' + (hn != null ? "현재 HOT100 " + hn + "위" : "현재 HOT100 밖") + "</p>" +
        '<div id="dtChartHot">' + (Object.keys(hh).length ? chart(hh, NOW, agoDay(1), { name: "HOT100", freeze: false }) : '<p class="dt-empty">HOT100 시간별 기록은 이 곡이 HOT100에 오르면 쌓이기 시작해요.</p>') + "</div>" +
        "</div>" +
      '<div class="dt-pane" data-p="day" hidden>' +
        (daily(s) || '<p class="dt-empty">일간 TOP 100에 오른 기록이 아직 없어요.</p>') + "</div>" +
      "</div>";
    /* 그래프 비교 날짜 바꾸기: 표 날짜 · 폰 날짜 알약을 누르면 그날 선이 회색으로 보여요 (처음엔 어제). 오늘을 누르면 어제와 비교해요 */
    function agoDay(n) { return n ? keyOf(new Date(dateOf(NOW.slice(0, 10) + " 00").getTime() - n * 864e5)).slice(0, 10) : ""; }
    function setCmp(d) {
      var today = NOW.slice(0, 10);
      if (d === today) d = agoDay(1);
      ov.querySelector("#dtChart").innerHTML = chart(h, NOW, d);
      [].forEach.call(ov.querySelectorAll(".dt-h tr[data-day]"), function (tr) { tr.classList.toggle("sel", !!d && tr.dataset.day === d); });
    }
    function showTab(k) {
      [].forEach.call(ov.querySelectorAll(".dt-tabs button"), function (b) { b.classList.toggle("on", b.dataset.t === k); b.setAttribute("aria-selected", b.dataset.t === k ? "true" : "false"); });
      [].forEach.call(ov.querySelectorAll(".dt-pane"), function (pn) { pn.hidden = pn.dataset.p !== k; });
      if (k === "top") {
        var scr = ov.querySelector(".dt-h"), curTh = ov.querySelector(".dt-h th.cur");
        if (scr && curTh) scr.scrollLeft = Math.max(0, curTh.offsetLeft - scr.clientWidth + curTh.offsetWidth + 24);
      }
    }
    ov.addEventListener("click", function (e) {
      var tb = e.target.closest && e.target.closest(".dt-tabs button");
      if (tb) { showTab(tb.dataset.t); return; }
      var pk = e.target.closest && e.target.closest(".dt-pick");
      if (pk) { setCmp(pk.parentNode.dataset.day); return; }
      var hp = e.target.closest && e.target.closest(".hg-pill");
      if (hp) {
        var vt = hp.closest(".dt-vert");
        [].forEach.call(vt.querySelectorAll(".hg-pill"), function (b) { b.classList.toggle("on", b === hp); });
        [].forEach.call(vt.querySelectorAll(".hg"), function (g, j) { g.hidden = j !== +hp.dataset.i; });
        setCmp(hp.dataset.day);
        return;
      }
      var ft = e.target.closest && e.target.closest(".fz-t");
      if (ft) {
        var tb = ft.closest(".dt-vtb"), closed = tb.classList.toggle("fz-closed");
        ft.setAttribute("aria-expanded", closed ? "false" : "true");
        ft.querySelector(".fz-l").textContent = closed ? "펼치기" : "접기";
        return;
      }
      if (e.target === ov || e.target.className === "dt-x") close();
    });
    function tip(e) {
      var c = e.target.closest && e.target.closest(".dt-hit"); if (!c) return;
      var w = c.closest(".dt-wrap"), t = w.querySelector(".dt-tip"), r = c.getBoundingClientRect(), q = w.getBoundingClientRect();
      t.textContent = c.getAttribute("data-t"); t.hidden = false;
      var x = r.left + r.width / 2 - q.left, half = t.offsetWidth / 2;
      t.style.left = Math.min(Math.max(x, half), q.width - half) + "px"; t.style.top = (r.top + r.height / 2 - q.top) + "px";
    }
    ov.addEventListener("mouseover", tip); ov.addEventListener("click", tip);
    ov.addEventListener("mouseout", function (e) { if (e.target.closest && e.target.closest(".dt-hit")) { var t = ov.querySelector(".dt-tip"); if (t && e.pointerType !== "touch") t.hidden = true; } });
    document.body.appendChild(ov);
    setCmp(agoDay(1));
    showTab(tab);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
  }
  window.mxOpen = open;   /* melon-all.js 의 곡 카드에서 불러요: mxOpen(곡번호, "top" | "hot" | "day") */
  box.addEventListener("click", function (e) { var r = e.target.closest(".lv-row[data-id]"); if (r) open(r.dataset.id); });
  box.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var r = e.target.closest(".lv-row[data-id]"); if (r) { e.preventDefault(); open(r.dataset.id); }
  });

  fetch("data/melon.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (db) {
    NOW = String(db.checked || "").slice(0, 13); DB = db;
    var ids = Object.keys(db.songs);
    ids.forEach(function (k) { SONGS[k] = db.songs[k]; SONGS[k].id = k; });
    /* HOT100·주간·월간·연간에만 오른 곡도 상세를 열 수 있게 빈 기록으로 만들어 둬요 (목록에는 안 나와요) */
    Object.keys(db.charts || {}).forEach(function (ck) {
      var ps = (db.charts[ck] || {}).periods || {};
      Object.keys(ps).forEach(function (pk) {
        Object.keys(ps[pk]).forEach(function (sid) {
          if (!SONGS[sid]) SONGS[sid] = { id: sid, title: ps[pk][sid].title, artist: ps[pk][sid].artist, img: ps[pk][sid].img, rank: null, history: {}, daily: {} };
        });
      });
    });
    var on = ids.filter(function (k) { return SONGS[k].rank; }).sort(function (a, b) { return SONGS[a].rank - SONGS[b].rank; });
    var off = ids.filter(function (k) { return !SONGS[k].rank; }).sort(function (a, b) { return ((SONGS[a].peak || {}).rank || 999) - ((SONGS[b].peak || {}).rank || 999); });
    function row(id) {
      var s = SONGS[id];
      return '<article class="lv-row' + (s.rank ? " on" : "") + '" data-id="' + esc(id) + '" tabindex="0" role="button" aria-label="' + esc(s.title) + ' 상세 기록 보기">' +
        (s.img ? '<img class="lv-th" src="' + esc(s.img) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<span class="lv-th"></span>') +
        '<p class="lv-no">' + (s.rank ? s.rank + "<small>위</small>" + change(s) : "차트 밖") + "</p>" +
        '<div class="lv-main"><h3>' + esc(s.title) + "</h3><p>" + esc(s.artist) + "</p></div>" +
        '<p class="lv-like"><i style="font-style:normal;color:#00cd3c">♥</i> ' + Number(s.likeCnt || 0).toLocaleString("ko-KR") + "</p></article>";
    }
    box.innerHTML = '<h3 class="rec-h">멜론 실시간 TOP 100 (현재)' + (ids.length ? '<small class="lv-hint">곡을 누르면 시간별 순위를 볼 수 있어요. ▲▼ 한 시간 전 대비</small>' : "") + "</h3>" +
      (on.length ? '<div class="lv-list">' + on.map(row).join("") + "</div>" : '<p class="lv-empty">지금 TOP 100 안에 있는 곡이 없어요.</p>') +
      (off.length ? '<h3 class="rec-h">기록 시작 후 차트인했던 곡</h3><div class="lv-list">' + off.map(row).join("") + "</div>" : "");
    var ck = String(db.checked || ""); window.stDates.melon = ck ? +ck.slice(5, 7) + "." + +ck.slice(8, 10) + " " + ck.slice(11, 13) + ":00 기준" : ""; done();
  }).catch(function () {
    box.innerHTML = '<p class="lv-empty">실시간 순위 기록은 자동 수집이 시작되면 이곳에 표시돼요.</p>';
  });
})();
