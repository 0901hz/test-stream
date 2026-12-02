var views = {
  list: document.getElementById("gList"),
  detail: document.getElementById("gDetail"),
  faq: document.getElementById("gFaq"),
  stream: document.getElementById("gStream"),
  oneclick: document.getElementById("gOneClick")
};
var tabs = document.querySelectorAll("#gTabs a, #gSvc a");
var svcRow = document.getElementById("gSvc");

/* 서비스 줄을 "멜론 ▾" 알약 하나로 접고, 그 옆에 스밍 가이드 | 다운 가이드 | 뮤직웨이브 탭을 한 줄로 놓아요 */
var svcBtn = null, svcMenu = null, svcSlot = null;
if (svcRow) {
  var links = [].slice.call(svcRow.querySelectorAll("a"));
  svcRow.innerHTML = '<div class="svc-dd"><button type="button" class="svc-btn" aria-haspopup="true" aria-expanded="false"></button><div class="svc-menu" hidden></div></div><div class="svc-slot"></div>';
  svcBtn = svcRow.querySelector(".svc-btn"); svcMenu = svcRow.querySelector(".svc-menu"); svcSlot = svcRow.querySelector(".svc-slot");
  links.forEach(function (a) { svcMenu.appendChild(a); });
  function menu(open) { svcMenu.hidden = !open; svcBtn.setAttribute("aria-expanded", open ? "true" : "false"); }
  svcBtn.addEventListener("click", function (e) { e.stopPropagation(); menu(svcMenu.hidden); });
  svcMenu.addEventListener("click", function () { menu(false); });
  document.addEventListener("click", function (e) { if (!svcRow.contains(e.target)) menu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") menu(false); });
}
var titleEl = document.getElementById("gTitle"), subEl = document.getElementById("gSub");
var official = document.getElementById("gOfficial");

var upd = document.getElementById("gUpdated");
if (upd && typeof GUIDE_UPDATED !== "undefined") upd.textContent = "최종 수정 " + GUIDE_UPDATED;

tabs.forEach(function (a) { var s = SITES[a.dataset.id]; if (s) a.style.setProperty("--c", s.c); });

function show(k) { for (var v in views) views[v].hidden = (v !== k); }

function shotHtml(s, i) {
  var img = (s.shots || [])[i];
  if (!img) return '<div class="th">캡처</div>';

  return '<span class="zw" data-zoom="' + img + '" role="button" tabindex="0" aria-label="캡처 크게 보기">' +
    '<img class="th" src="' + img + '" alt="">' +
    '<span class="zb" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg></span></span>';
}
function renderTimeline(s) {
  return '<div class="tlw">' + s.steps.map(function (x, i) {
    var checks = x.checks.map(function (c) { return "<li>" + c + "</li>"; }).join("");
    return '<div class="tl"><span class="cn">' + (i + 1) + '</span><div class="cb"><div><p class="ct">' + x.t + "</p>" +
      (x.path ? '<span class="path">' + x.path + "</span>" : "") + '<ul class="ck">' + checks + "</ul></div>" + shotHtml(s, i) + "</div></div>";
  }).join("") + "</div>";
}

/* 체크리스트: 칸(처음에 · 매번)마다 아코디언. 한 번에 한 단계만 펼쳐지고, 펼친 단계에 캡처와 "했어요" 버튼이 나와요.
   "했어요" 기록은 이 브라우저에만 저장돼요 (서비스 · 칸 · 단계 번호로 기억해요). */
/* 글 속 ON · OFF 는 글자 뒤에 스위치 버튼을 붙여요, O · X 는 체크 · 엑스 동그라미로 바꿔요 (글자만 적어 두면 자동) */
function fmt(t) {
  return t.replace(/(^|[^A-Za-z0-9])(ON|OFF)(?![A-Za-z0-9])/g, function (_, a, m) {
    return a + '<span class="sw ' + (m === "ON" ? "on" : "off") + '" role="img" aria-label="' + (m === "ON" ? "켜짐" : "꺼짐") + '"><i></i></span>';
  }).replace(/(^|[^A-Za-z0-9])([OX])(?![A-Za-z0-9])/g, function (_, a, m) {
    return a + '<span class="ox ' + (m === "O" ? "o" : "x") + '" role="img" aria-label="' + (m === "O" ? "맞아요" : "안 돼요") + '">' + (m === "O" ? "✓" : "✕") + "</span>";
  });
}
function oxHtml(ox) {
  function row(cls, mark, arr) {
    return arr && arr.length ? '<span class="oxl ' + cls + '"><span class="ox ' + cls + '" aria-hidden="true">' + mark + "</span>" +
      arr.map(function (v) { return '<em class="chip">' + v + "</em>"; }).join("") + "</span>" : "";
  }
  return row("o", "✓", ox.o) + row("x", "✕", ox.x);
}
/* 다운 가이드 기기 기본값: 안드로이드는 모바일, 아이폰 · PC 는 PC (아이폰은 모바일 다운로드가 안 돼요) */
var dnMine = /android/i.test(navigator.userAgent || "") ? "mobile" : "pc", dnDev = dnMine;
var AC_KEY = "guideSteps";
function acLoad() { try { return JSON.parse(localStorage.getItem(AC_KEY) || "{}") || {}; } catch (e) { return {}; } }
function acSave(d) { try { localStorage.setItem(AC_KEY, JSON.stringify(d)); } catch (e) {} }
function pathHtml(p) {
  if (!p) return "";
  var parts = p.split(" › "), last = parts.pop();
  return '<span class="path">' + (parts.length ? parts.join(" › ") + " › " : "") + "<b>" + last + "</b></span>";
}
function renderChecklist(s, sid) {
  var done = acLoad();
  return s.groups.map(function (g, gi) {
    var sub = "", list = [];
    g.items.forEach(function (it, i) {
      /* 첫 줄이 "설정은 모두 설정 화면에서" 같은 설명이면 제목 아래 안내문으로 보여줘요 */
      if (i === 0 && it.shot == null && /설정 화면에서/.test(it.text)) { sub = '<p class="sec-sub">' + it.text + (it.path ? " · <b>" + it.path + "</b>" : "") + "</p>"; return; }
      list.push(it);
    });
    var keys = list.map(function (_, n) { return sid + "-" + gi + "-" + n; });
    var cnt = keys.filter(function (k) { return done[k]; }).length;
    var open = keys.findIndex(function (k) { return !done[k]; });   /* 아직 안 한 첫 단계 번호만 표시하고, 처음엔 모두 닫아 둬요 (시작하기와 같게) */
    var items = list.map(function (it, n) {
      var k = keys[n], img = it.shot != null && (s.shots || [])[it.shot];
      return '<div class="ac' + (n === open ? " nx" : "") + (done[k] ? " dn" : "") + '" data-k="' + k + '"><span class="bx">' + (done[k] ? "✓" : n + 1) + "</span>" +
        '<div class="ac-card"><button type="button" class="ac-hd"><span class="itx">' + pathHtml(it.path) + '<span class="it-tx">' + fmt(it.text) + (it.tag ? " " + [].concat(it.tag).map(function (g) { return '<span class="pill">' + g + "</span>"; }).join(" ") : "") + (it.ox ? oxHtml(it.ox) : "") + "</span>" + (it.note ? '<span class="it-note">' + it.note + "</span>" : "") + (it.warn ? '<span class="it-warn">⚠ ' + it.warn + "</span>" : "") + "</span>" +
        (img ? '<em class="ac-cam">캡처</em>' : "") + '<i class="ac-ar">›</i></button>' +
        '<div class="ac-bd' + (img ? "" : " no-shot") + '">' + (img ? '<div class="ac-shot">' + shotHtml(s, it.shot) + "</div>" : "") +
        '<div class="ac-side">' + (img ? "<p>앱 화면이 캡처와 같은지 확인하고 바꿔 주세요. 돋보기를 누르면 크게 볼 수 있어요.</p>" : "") +
        '<button type="button" class="ac-ok">' + (done[k] ? "다시 하기" : "했어요") + "</button></div></div></div></div>";
    }).join("");
    /* 시작하기 로드맵과 같은 틀: 제목 + 처음부터 / 진행 막대 / 완료 수 / 세로선 위 단계 카드 */
    return '<div class="sec acs"><div class="sh">' + g.title + '<button type="button" class="ac-reset">처음부터</button></div>' +
      '<div class="ac-bar"><span style="width:' + (list.length ? cnt / list.length * 100 : 0) + '%"></span></div>' +
      '<p class="ac-cnt">' + list.length + "단계 중 " + cnt + '단계 완료</p>' + sub + '<div class="acl">' + items + "</div></div>";
  }).join("");
}

function render() {
  var id = location.hash.replace("#", "");
  if (id === "guide") id = "melon";
  // 서비스 주소 뒤에 -down / -wave 가 붙으면 다운 가이드 / 뮤직웨이브 가이드예요 (예: #melon-wave)
  var mm = id.match(/^([a-z]+)-(down|wave)$/), mode = "stream";
  if (mm && SITES[mm[1]]) { id = mm[1]; mode = mm[2]; }
  var s = SITES[id];
  if (s && mode === "wave" && !(id === "melon" && typeof MUSICWAVE !== "undefined")) mode = "stream";
  var key = s ? "detail" : (views[id] && id !== "list" && id !== "detail" ? id : "list");
  if (key === "list") id = "";

  if (svcRow) svcRow.hidden = !s;
  tabs.forEach(function (a) {

    if (a.dataset.id === id || (a.dataset.id === "guide" && s)) { a.setAttribute("aria-current", "page"); a.scrollIntoView({ block: "nearest", inline: "nearest" }); }
    else a.removeAttribute("aria-current");
  });

  var title, sub;
  if (s) {

    var steps = s.steps || [
      { a: s.name + " 앱 설치 후", hl: "로그인하기", t: "1. 로그인", d: "앱을 설치하고 로그인해요." },
      { a: "이용권은", hl: "공식 사이트에서 확인", t: "2. 이용권 고르기", d: "구성과 가격은 시기마다 달라요." },
      { a: "듣고 싶은 곡을", hl: "재생목록에 담기", t: "3. 재생목록 만들기", d: "앨범을 검색해 곡을 한 재생목록에 모아 두세요." },
      { a: "재생 시간이", hl: "올라가는지 확인", t: "4. 정상 재생 확인", d: "곡이 끝까지 재생되는지 확인해요." }
    ];
    var rows = steps.map(function (x, i) {
      var img = (s.shots || [])[i];
      var shot = img ? '<img class="shot" src="' + img + '" alt="">' : '<div class="shot">캡처 이미지</div>';
      return '<div class="gl-step">' + shot + '<div class="txt"><p class="a">' + x.a + '</p><p class="hl">' + x.hl + '</p><p class="t">' + x.t + '</p><p class="d">' + x.d + '</p></div></div>';
    }).join("");
    if (s.layout === "timeline") rows = renderTimeline(s);
    else if (s.layout === "checklist") rows = renderChecklist(s, id);
    views.detail.style.setProperty("--c", s.c);
    views.detail.style.setProperty("--sw", s.sw || s.c);   /* ON 스위치 색: 앱 캡처 색(sw) 없으면 서비스 색 */
    // 화면 안 전환 버튼: 스밍 가이드 | 다운 가이드 | 뮤직웨이브(멜론만)
    var modes = [["stream", "스밍 가이드", ""], ["down", "다운 가이드", "-down"]];
    if (id === "melon" && typeof MUSICWAVE !== "undefined") modes.push(["wave", "뮤직웨이브", "-wave"]);
    var modeBar = s.soon ? "" : '<div class="g-mode" role="group" aria-label="가이드 종류">' + modes.map(function (m) {
      return '<a href="#' + id + m[2] + '"' + (m[0] === mode ? ' aria-current="page"' : "") + ">" + m[1] + "</a>";
    }).join("") + "</div>";
    if (s.soon) {
      views.detail.innerHTML = '<div class="g-soon"><b>준비 중이에요</b></div>' +
        '<div class="g-tip"><b>TIP</b><p>' + s.tip + '</p></div>';
      title = s.name + " 스트리밍 가이드"; sub = "스트리밍 시작 전 준비하기";
    } else if (mode === "down") {
      var D = s.down;
      if (D) {
        // 다운 가이드: 맨 위 짧은 안내 + 모바일 | PC 전환 + 스밍 가이드와 같은 체크리스트 (체크 기록은 서비스-down-기기 로 따로 저장돼요)
        var rl = (D.rules || []).length ? '<ul class="dn-rules">' +
          D.rules.map(function (t) { return "<li>" + fmt(t) + "</li>"; }).join("") + "</ul>" : "";
        var dv = D.mobile && D.pc ? dnDev : "mobile", part = D[dv] || D;
        var dvBar = D.mobile && D.pc ? '<div class="oc-pills dn-dev" role="group" aria-label="기기 고르기">' +
          [["mobile", "모바일"], ["pc", "PC"]].map(function (m) {
            return '<button type="button" class="oc-pill" data-dndev="' + m[0] + '" aria-pressed="' + (m[0] === dv) + '">' + m[1] + (m[0] === dnMine ? "<small>지금 기기</small>" : "") + "</button>";
          }).join("") + (id === "melon" ? '<a class="oc-pill dn-cash" href="melon-cash.html">멜론 캐시 충전<em>›</em></a>' : "") + "</div>" : "";
        views.detail.innerHTML = modeBar + rl + dvBar + renderChecklist({ groups: part.groups, shots: part.shots }, id + "-down-" + dv) +
          (D.tip ? '<div class="g-tip"><b>TIP</b><p>' + D.tip + "</p></div>" : "");
      } else {
        views.detail.innerHTML = modeBar + '<div class="g-soon"><b>준비 중이에요</b></div>';
      }
      title = s.name + " 다운로드 가이드"; sub = "곡을 구매하고 내려받는 방법";
    } else if (mode === "wave") {
      var W = MUSICWAVE, n = 0;
      function grp(name, list) {
        return '<div class="wv-g"><p class="wv-h">' + name + '</p><ol class="wv-steps">' +
          list.map(function (t) { n++; return '<li><i>' + n + "</i><span>" + t + "</span></li>"; }).join("") + "</ol></div>";
      }
      views.detail.innerHTML = modeBar +
        '<a class="wv-go" href="' + W.url + '" target="_blank" rel="noopener">정국 음원정보팀 뮤직웨이브 바로가기 ›</a>' +
        '<div class="wv-box">' + grp("처음 한 번", W.first || []) + grp("다음부터 들어올 때", W.again || []) +
        (W.image ? '<button type="button" class="wv-pic" data-zoom="' + W.image + '">그림으로 보기 ›</button>' : "") + "</div>";
      title = "뮤직웨이브로 함께 듣기"; sub = "정국 음원정보팀 채널을 북마크하고 같이 들어요";
    } else {
      views.detail.innerHTML = modeBar + rows + '<div class="g-tip"><b>TIP</b><p>' + s.tip + '</p></div>';
      title = s.name + " 스트리밍 가이드"; sub = "스트리밍 시작 전 준비하기";
    }
    if (svcBtn) {
      svcBtn.innerHTML = '<i style="background:' + s.c + '"></i>' + s.name + "<em>▾</em>";
      svcRow.style.setProperty("--svc", s.c);   /* 탭 밑줄을 서비스 색으로 */
      svcSlot.innerHTML = "";
      var mb = views.detail.querySelector(".g-mode"); if (mb) svcSlot.appendChild(mb);
    }
    if (official) { official.href = s.url; official.hidden = false; }
  } else {
    if (official) official.hidden = true;
    if (key === "faq") { title = "자주 묻는 질문"; sub = "궁금한 점을 눌러서 확인해 보세요."; }
    else if (key === "stream") { title = "스밍리스트"; sub = "권장 스밍리스트 곡 순서예요."; }
    else if (key === "oneclick") { title = "원클릭"; sub = "앱과 기기를 고르고 번호 순서대로 눌러 담아요."; }
    else { title = "시작하기"; sub = "어디서 시작할지 모르겠다면 여기부터 확인해요."; }
  }
  titleEl.textContent = title; subEl.textContent = sub;
  document.title = title + " - 정국 음원정보팀";
  show(key);
}

(function () {
  var box = views.oneclick;
  if (!box || typeof ONECLICK === "undefined" || !ONECLICK.length) return;
  var KEY = "oc-done-v1";
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ok(u) { return u && !/^\s*javascript:/i.test(u); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var done = load();

  var ua = navigator.userAgent || "";
  var myDev = /android/i.test(ua) ? "android" : (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) ? "ios" : "pc";
  function pickGroup(sv) {
    for (var i = 0; i < sv.groups.length; i++) if ((" " + (sv.groups[i].dev || "") + " ").indexOf(" " + myDev + " ") > -1) return i;
    return 0;
  }
  var app = 0, grp = pickGroup(ONECLICK[0]);

  function draw() {
    var sv = ONECLICK[app], g = sv.groups[grp];
    var links = g.links.map(function (u, i) { return { u: u, n: i + 1 }; }).filter(function (x) { return ok(x.u); });
    var many = g.links.length > 1;
    var cnt = links.filter(function (x) { return done[x.u]; }).length;
    var nextU = (links.filter(function (x) { return !done[x.u]; })[0] || {}).u;
    var apps = ONECLICK.map(function (a, i) {
      return '<button type="button" class="oc-pill" data-app="' + i + '" style="--c:' + esc(a.c || "#bdbdc4") + '"' + (i === app ? ' aria-pressed="true"' : ' aria-pressed="false"') + "><i></i>" + esc(a.name) + "</button>";
    }).join("");
    var devs = sv.groups.map(function (x, i) {
      var mine = (" " + (x.dev || "") + " ").indexOf(" " + myDev + " ") > -1;
      return '<button type="button" class="oc-pill" data-grp="' + i + '"' + (i === grp ? ' aria-pressed="true"' : ' aria-pressed="false"') + ">" + esc(x.label) + (mine ? '<small>지금 기기</small>' : "") + "</button>";
    }).join("");
    var btns = links.map(function (x) {
      var web = /^https?:/i.test(x.u);
      var cls = done[x.u] ? " done" : (x.u === nextU ? " next" : "");
      return '<a class="oc-num' + cls + (many ? "" : " one") + '" data-u="' + esc(x.u) + '" href="' + esc(x.u) + '"' + (web ? ' target="_blank" rel="noopener"' : "") + ">" +
        (done[x.u] ? "✓ " : "") + (many ? x.n : "담기") + "</a>";
    }).join("");
    box.style.setProperty("--c", sv.c || "#bdbdc4");
    box.innerHTML =
      '<div class="oc-step"><p class="oc-st">① 앱</p><div class="oc-pills">' + apps + "</div></div>" +
      '<div class="oc-step"><p class="oc-st">② 기기</p><div class="oc-pills">' + devs + "</div></div>" +
      '<div class="oc-step oc-go"><p class="oc-st">③ ' + (many ? "1번부터 차례로 담기" : "눌러서 담기") +
        (links.length ? '<span class="oc-cnt">' + cnt + " / " + links.length + " 담음</span>" : "") + "</p>" +
        (links.length ? '<div class="oc-nums">' + btns + "</div>" : '<p class="oc-wait">링크 준비 중이에요. 곧 올려 둘게요.</p>') +
        (sv.note ? '<p class="oc-note">' + esc(sv.note) + "</p>" : "") +
        (cnt ? '<button type="button" class="oc-reset">✓ 표시 지우기</button>' : "") +
      "</div>" +
      '<p class="oc-foot">담은 뒤에는 <a href="#stream">스밍리스트</a>에서 곡 순서를 확인해 보세요.</p>';
  }
  box.addEventListener("click", function (e) {
    var t = e.target.closest("[data-app], [data-grp], [data-u], .oc-reset");
    if (!t) return;
    if (t.dataset.app != null) { app = +t.dataset.app; grp = pickGroup(ONECLICK[app]); draw(); }
    else if (t.dataset.grp != null) { grp = +t.dataset.grp; draw(); }
    else if (t.dataset.u != null) { done[t.dataset.u] = 1; save(done); setTimeout(draw, 0); }
    else { ONECLICK[app].groups[grp].links.forEach(function (u) { delete done[u]; }); save(done); draw(); }
  });
  draw();
})();

window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });
render();

var copyBtn = document.getElementById("gCopy");
if (copyBtn) copyBtn.addEventListener("click", function () {
  var lbl = this.querySelector("span");
  try {
    navigator.clipboard.writeText(location.href).then(function () {
      lbl.textContent = "복사됨";
      setTimeout(function () { lbl.textContent = "링크 복사"; }, 1500);
    }, function () {});
  } catch (e) {}
});

/* 아코디언: 단계 제목을 누르면 그 단계만 펼쳐요. "했어요"를 누르면 ✓ 표시 후 다음 안 한 단계를 펼쳐요 */
function acDraw(sec, d) {
  var all = [].slice.call(sec.querySelectorAll(".ac")), n = 0, nx = -1;
  all.forEach(function (x, i) {
    var on = !!d[x.dataset.k]; if (on) n++; else if (nx < 0) nx = i;
    x.classList.toggle("dn", on);
    x.querySelector(".bx").textContent = on ? "✓" : i + 1;
    x.querySelector(".ac-ok").textContent = on ? "다시 하기" : "했어요";
  });
  all.forEach(function (x, i) { x.classList.toggle("nx", i === nx); });
  sec.querySelector(".ac-bar span").style.width = (all.length ? n / all.length * 100 : 0) + "%";
  sec.querySelector(".ac-cnt").textContent = all.length + "단계 중 " + n + "단계 완료";
  return nx;
}
function acOpen(all, i) {
  all.forEach(function (x, j) { x.classList.toggle("op", j === i); });
  if (all[i]) all[i].scrollIntoView({ block: "nearest", behavior: "smooth" });
}
views.detail.addEventListener("click", function (e) {
  var hd = e.target.closest(".ac-hd"), ok = e.target.closest(".ac-ok"), rs = e.target.closest(".ac-reset");
  if (!hd && !ok && !rs) return;
  var sec = (hd || ok || rs).closest(".sec"), all = [].slice.call(sec.querySelectorAll(".ac")), d = acLoad();
  if (rs) { all.forEach(function (x) { delete d[x.dataset.k]; }); acSave(d); acDraw(sec, d); acOpen(all, 0); return; }
  var ac = (hd || ok).closest(".ac");
  if (hd) { var was = ac.classList.contains("op"); all.forEach(function (x) { x.classList.remove("op"); }); if (!was) ac.classList.add("op"); return; }
  var k = ac.dataset.k;
  /* 단계를 다 끝낸 뒤 "다시 하기"를 누르면 그 칸 전체를 처음(1단계)부터 다시 해요 */
  var allDone = all.every(function (x) { return d[x.dataset.k]; });
  if (allDone) all.forEach(function (x) { delete d[x.dataset.k]; });
  else if (d[k]) delete d[k]; else d[k] = 1;
  acSave(d);
  var nx = acDraw(sec, d);
  if (allDone) acOpen(all, 0); else if (d[k] && nx >= 0) acOpen(all, nx); else if (d[k]) acOpen(all, -1);
});
views.detail.addEventListener("click", function (e) {
  var b = e.target.closest("[data-open]");
  if (!b) return;
  var box = b.parentNode.querySelector(".its");
  box.hidden = !box.hidden;
  b.textContent = box.hidden ? "캡처 ›" : "캡처 닫기";
});

var lb = document.createElement("div");
lb.className = "lb long"; lb.hidden = true;   // 세로로 긴 캡처는 화면에 맞추지 않고 위아래로 스크롤해서 봐요
lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "캡처 크게 보기");
lb.innerHTML = '<button type="button" class="lb-x" aria-label="닫기">&times;</button><img class="lb-img" alt="">';
document.body.appendChild(lb);
var lbImg = lb.querySelector(".lb-img"), lbLast = null;
function openLb(src, from) {
  lbLast = from || null;
  lbImg.src = src; lb.hidden = false; lb.scrollTop = 0;
  document.body.style.overflow = "hidden";
  lb.querySelector(".lb-x").focus();
}
function closeLb() {
  if (lb.hidden) return;
  lb.hidden = true; lbImg.removeAttribute("src");
  document.body.style.overflow = "";
  if (lbLast) lbLast.focus();
}
views.detail.addEventListener("click", function (e) {
  var z = e.target.closest("[data-zoom]");
  if (z) openLb(z.dataset.zoom, z);
});
views.detail.addEventListener("keydown", function (e) {
  if (e.key !== "Enter" && e.key !== " ") return;
  var z = e.target.closest("[data-zoom]");
  if (z) { e.preventDefault(); openLb(z.dataset.zoom, z); }
});
lb.addEventListener("click", function (e) {
  if (e.clientX > lb.clientWidth) return;   // 스크롤바를 누른 경우는 닫지 않아요
  if (e.target !== lbImg) closeLb();
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
views.detail.addEventListener("click", function (e) {
  var b = e.target.closest("[data-dndev]");
  if (!b || b.dataset.dndev === dnDev) return;
  dnDev = b.dataset.dndev; render();
});
window.addEventListener("hashchange", closeLb);
