/* tabbar.js : 모바일(600px 이하) 하단 탭 바
   맨 위 메뉴(header nav)의 링크를 읽어서 만들어요. 메뉴를 바꾸면 여기도 저절로 따라가요.
   탭 5칸: 홈 · 스밍 준비 · 차트 · 유튜브 · 더보기(나머지). 탭에 들어갈 페이지는 아래 MAIN 에서 골라요. */
(function () {
  var nav = document.querySelector("header nav");
  if (!nav || document.querySelector(".tabbar")) return;

  var MAIN = ["index.html", "guide.html", "streams.html", "videos.html"];

  /* 아이폰 아래쪽 홈 막대와 겹치지 않게 safe area 를 켜요 */
  var vp = document.querySelector('meta[name="viewport"]');
  if (vp && !/viewport-fit/.test(vp.content)) vp.content += ", viewport-fit=cover";

  function file(a) { return (a.getAttribute("href") || "").split("#")[0].split("?")[0]; }
  function label(a) { return (a.firstChild && a.firstChild.nodeType === 3 ? a.firstChild.textContent : a.textContent).trim(); }
  function icon(a) { var s = a.querySelector("svg"); return s ? s.outerHTML : ""; }

  var links = [].slice.call(nav.querySelectorAll("a"));
  var main = MAIN.map(function (f) { return links.filter(function (a) { return file(a) === f; })[0]; }).filter(Boolean);
  var more = links.filter(function (a) { return main.indexOf(a) < 0; });
  var moreOn = more.some(function (a) { return a.classList.contains("on"); });

  var bar = document.createElement("div");
  bar.className = "tabbar";
  bar.setAttribute("role", "navigation");
  bar.setAttribute("aria-label", "하단 메뉴");
  bar.innerHTML = main.map(function (a) {
    var on = a.classList.contains("on");
    return '<a class="tb-i' + (on ? " on" : "") + '" href="' + a.getAttribute("href") + '"' + (on ? ' aria-current="page"' : "") + ">" + icon(a) + "<span>" + label(a) + "</span></a>";
  }).join("") +
    '<button type="button" class="tb-i' + (moreOn ? " on" : "") + '" aria-haspopup="true" aria-expanded="false" aria-controls="tbSheet">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></svg><span>더보기</span></button>';

  var sheet = document.createElement("div");
  sheet.className = "tb-sheet";
  sheet.id = "tbSheet";
  sheet.innerHTML = more.map(function (a) {
    return '<a href="' + a.getAttribute("href") + '"' + (a.classList.contains("on") ? ' class="on" aria-current="page"' : "") + ">" + icon(a) + label(a) + "</a>";
  }).join("");

  document.body.appendChild(sheet);
  document.body.appendChild(bar);

  var btn = bar.querySelector("button");
  function set(open) {
    sheet.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); set(!sheet.classList.contains("open")); });
  document.addEventListener("click", function (e) { if (!sheet.contains(e.target)) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
})();
