(function () {
  var box = document.getElementById("recBox");
  if (!box || typeof RECORDS === "undefined") return;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n(v) { return v == null ? "-" : v; }
  function num(v) { return v == null ? "-" : Number(v).toLocaleString("ko-KR"); }
  function rk(v, lbl) {
    var top = (v === 1) ? " best" : "";
    return '<td data-l="' + lbl + '" class="r' + top + (v == null ? " nil" : "") + '">' + n(v) + "</td>";
  }
  var KINDS = [["", "전체"], ["release", "발매"], ["feature", "참여"]];
  function isK(r, k) { return !k || (k === "feature" ? r.kind === "feature" : r.kind !== "feature"); }   /* 발매 = 싱글 · 정규 · OST */
  var C = RECORDS.charted || [], M = RECORDS.missed || [], cur = "";
  function inDay(r) { return r.day != null && r.day <= 100; }
  function draw() {
    function v(x) { return x == null ? 9999 : x; }                  // 기록이 없으면 맨 뒤로
    var list = C.filter(function (r) { return isK(r, cur); })
      .sort(function (a, b) { return (v(a.hot) - v(b.hot)) || (v(a.day) - v(b.day)); });   // TOP100 최고 순위 높은 순 (같으면 일간 순)
    var tabs = KINDS.filter(function (k) { return !k[0] || C.some(function (r) { return isK(r, k[0]); }); }).map(function (k) {
      var cnt = C.filter(function (r) { return isK(r, k[0]); }).length;
      return '<button type="button" data-k="' + k[0] + '"' + (cur === k[0] ? ' aria-pressed="true"' : ' aria-pressed="false"') + ">" + k[1] + " <span>" + cnt + "</span></button>";
    }).join("");
    var rows = list.map(function (r) {
      return "<tr><th scope=\"row\"><b>" + esc(r.title) + (r.late ? '<em class="tag">후발매</em>' : "") + "</b><span>" + esc(r.sub) + " · " + esc(r.date) + "</span></th>" +
        rk(r.hot, "TOP100") + rk(r.day, "일간") + rk(r.week, "주간") + rk(r.month, "월간") +
        '<td data-l="진입 이용자수" class="u' + (r.users == null ? " nil" : "") + '">' + num(r.users) + "</td></tr>";
    }).join("");
    var miss = M.map(function (r) {
      return "<li><b>" + esc(r.title) + "</b><span>" + esc(r.sub) + "</span></li>";
    }).join("");
    box.innerHTML =
      '<div class="rec-kinds" role="group" aria-label="곡 종류">' + tabs + "</div>" +
      '<div class="rec-sum"><span>곡 <b>' + list.length + "</b></span><span>일간 진입 <b>" + list.filter(inDay).length + "</b></span><em>" + esc(RECORDS.asof) + "</em></div>" +
      '<table class="rec-tb"><thead><tr><th>곡</th><th>TOP100 최고</th><th>일간 최고</th><th>주간 최고</th><th>월간 최고</th><th>진입 이용자수</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      (M.length && !cur ? '<h3 class="rec-h">차트 미진입</h3><ul class="rec-miss">' + miss + "</ul>" : "");
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-k]");
    if (b) { cur = b.dataset.k; draw(); }
  });
  draw();
})();
