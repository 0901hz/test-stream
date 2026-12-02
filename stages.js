(function () {
  var box = document.getElementById("stageList"), tabs = document.getElementById("stageTabs");
  if (!box || typeof STAGES === "undefined") return;
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function key(d) { var n = String(d).split(".").map(Number); return (n[0] || 0) * 10000 + (n[1] || 0) * 100 + (n[2] || 0); }
  var CATS = [["", "전체"], ["show", "음악방송"], ["tv", "해외 방송"], ["concert", "공연"]];
  var NAME = { show: "음악방송", tv: "해외 방송", concert: "공연" };
  var LIST = STAGES.slice().sort(function (a, b) { return key(b.date) - key(a.date); });

  function card(s) {
    var d = String(s.date).split(".");
    var vids = (s.videos || []).filter(Boolean);
    var media = vids.length
      ? '<div class="sg-vids">' + vids.map(function (id, i) {
          return '<a class="sg-v" href="https://www.youtube.com/watch?v=' + esc(id) + '" target="_blank" rel="noopener" aria-label="' + esc(s.title) + " 영상 " + (i + 1) + '">' +
            '<img src="https://i.ytimg.com/vi/' + esc(id) + '/mqdefault.jpg" alt="" loading="lazy"><span class="sg-play" aria-hidden="true">▶</span></a>';
        }).join("") + "</div>"
      : (s.novideo ? '<p class="sg-none">' + esc(s.novideo) + "</p>" : "");
    return '<article class="sg">' +
      '<div class="sg-date"><b>' + esc(d[1] || "") + "." + esc(d[2] || "") + "</b><span>" + esc(d[0]) + "</span></div>" +
      '<div class="sg-main"><h3>' + esc(s.title) + (s.note ? "<em>" + esc(s.note) + "</em>" : "") + "</h3>" +
        "<p>" + esc(NAME[s.cat] || "") + (s.venue ? " · " + esc(s.venue) : "") + (vids.length > 1 ? " · 영상 " + vids.length + "개" : "") + "</p>" + media + "</div></article>";
  }
  function render() {
    var h = location.hash.replace("#", ""), k = NAME[h] ? h : "";
    tabs.innerHTML = CATS.map(function (c) {
      var n = LIST.filter(function (s) { return !c[0] || s.cat === c[0]; }).length;
      return '<a href="#' + c[0] + '"' + (c[0] === k ? ' aria-current="page"' : "") + (c[0] ? "" : ' style="--c:#bdbdc4"') + "><i></i><b>" + c[1] + "</b><span>" + n + "</span></a>";
    }).join("");
    box.innerHTML = LIST.filter(function (s) { return !k || s.cat === k; }).map(card).join("") || '<p class="sg-empty">아직 등록된 무대가 없어요.</p>';
  }
  window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });
  render();
})();
