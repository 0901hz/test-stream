const Glass = (function () {
  const ov = document.createElement("div");
  ov.className = "ov";
  document.body.appendChild(ov);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  let opened = null;

  function open(o) {
    if (opened) return;
    const r = o.target.getBoundingClientRect();
    const fl = document.createElement("div");
    fl.className = "fl";
    Object.assign(fl.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    fl.innerHTML = '<div class="in"><div class="sd fr' + (o.bare ? " bare" : "") + '" style="' + (o.frStyle || "") + '">' + o.front + "</div>" +
                   '<div class="sd bk ' + (o.shape || "") + '" style="' + (o.bkStyle || "") + '">' + o.back + "</div></div>";
    document.body.appendChild(fl);
    fl.querySelector(".px").addEventListener("click", close);

    o.card.style.visibility = "hidden";
    ov.classList.add("on");
    window.__modalOpen = true;

    const tx = innerWidth / 2 - o.W / 2, ty = innerHeight / 2 - o.H / 2;
    fl.animate(
      [{ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" },
       { left: tx + "px", top: ty + "px", width: o.W + "px", height: o.H + "px" }],
      { duration: still ? 0 : 700, easing: EASE, fill: "forwards" });
    fl.firstChild.animate(
      [{ transform: "rotateY(0) rotateZ(-3deg)" },
       { transform: "rotateY(90deg) rotateZ(0) scale(1.04)", offset: 0.5 },
       { transform: "rotateY(180deg)" }],
      { duration: still ? 0 : 850, easing: "cubic-bezier(.3,.7,.2,1)", fill: "forwards" });

    opened = { fl: fl, card: o.card, target: o.target };

    setTimeout(function () {
      const ol = fl.querySelector(".bk ol"), mo = fl.querySelector(".bk .more");
      if (!ol || !mo) return;
      const lis = Array.prototype.slice.call(ol.children);
      let shown = lis.length;
      lis.forEach(function (li, i) {
        if (li.offsetTop - ol.offsetTop + li.offsetHeight > ol.clientHeight + 1) { li.style.visibility = "hidden"; if (i < shown) shown = i; }
      });
      if (shown < lis.length && shown > 1) {
        lis[shown - 1].style.visibility = "hidden"; shown--;
        mo.textContent = "외 " + (lis.length - shown) + (o.unit || "곡"); mo.hidden = false;
      }
    }, 1100);
  }

  function close() {
    if (!opened) return;
    const fl = opened.fl, card = opened.card;
    const r = opened.target.getBoundingClientRect();
    opened = null;
    ov.classList.remove("on");
    window.__modalOpen = false;

    const now = fl.getBoundingClientRect();
    fl.firstChild.animate(
      [{ transform: "rotateY(180deg)" }, { transform: "rotateY(0)" }],
      { duration: still ? 0 : 650, easing: "cubic-bezier(.3,.7,.2,1)", fill: "forwards" });
    const back = fl.animate(
      [{ left: now.left + "px", top: now.top + "px", width: now.width + "px", height: now.height + "px" },
       { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" }],
      { duration: still ? 0 : 650, easing: EASE, fill: "forwards" });
    back.onfinish = function () { fl.remove(); card.style.visibility = ""; };
  }

  ov.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  return { open: open, close: close };
})();

function ticketFace(o) {
  const rows = (o.rows || []).filter(function (r) { return r[1]; })
    .map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");
  return '<button class="px" type="button" aria-label="닫기">×</button>' +
         '<span class="t-head">' + o.label + "</span>" +
         '<div class="tk-top">' + (o.thumb || "") + '<h3 class="tt">' + o.title + "</h3></div>" +
         (rows ? '<dl class="t-info">' + rows + "</dl>" : "") +
         (o.photo ? '<div class="t-photo" style="--poster:url(\'' + o.photo + '\')"></div>' : "") +
         (o.list ? '<ol class="' + (o.bul ? "bul" : "") + '">' + o.list + '</ol><div class="more" hidden></div>' : "") +
         (o.link ? '<div class="btns"><a class="b1" href="' + o.link + '">' + o.linkText + "</a></div>" : "");
}

const ALL_ALBUMS = (typeof ALBUMS !== "undefined" ? ALBUMS : []);
function albumKey(a) {
  const n = String(a.date || "").split(".").map(Number);
  return (n[0] || 0) * 10000 + (n[1] || 0) * 100 + (n[2] || 0);
}
const SORTED = ALL_ALBUMS.slice().sort(function (x, y) { return albumKey(y) - albumKey(x); });
const albumBox = document.getElementById("albums");
const albumTabs = document.getElementById("albumTabs");

function todayKey() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }

function albumCard(a) {
  const i = ALL_ALBUMS.indexOf(a);
  const disc = a.disc || a.image;
  const sub = a.kind === "feature" ? (a.artist || "참여") : (a.type || "");

  if (albumKey(a) > todayKey()) {
    const md = String(a.date || "").split(".").slice(1).join(".");
    return `
      <div class="card up" data-i="${i}">
        <div class="slab"><div class="up-ph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/></svg><span class="up-d">${md}</span></div></div>
        <h3>${a.title}</h3>
        <p>${sub} · 발매 예정</p>
      </div>`;
  }

  return `
      <div class="card" data-i="${i}" tabindex="0" role="button" aria-label="${a.title} 트랙 보기">
        <div class="slab">
          <div class="disc"><img src="${disc}" alt="" loading="lazy" onerror="if(this.dataset.f){this.onerror=null;this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'}else{this.dataset.f=1;this.src='${a.image}'}"></div>
          <img class="cover" src="${a.image}" alt="${a.title}" loading="lazy" onerror="this.onerror=null;this.alt='';this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'">
        </div>
        <h3>${a.title}</h3>
        <p>${sub} · ${a.date}${a.first ? " · 후발매" : ""}</p>
      </div>`;
}

function drawAlbums(kind) {
  if (!albumBox) return;
  const list = SORTED.filter(function (a) { return !kind || a.kind === kind; });
  const tk = todayKey();
  let lastY = null;
  albumBox.innerHTML = list.map(function (a) {
    let head = "";
    if (albumTabs) {
      const y = albumKey(a) > tk ? "예정" : String(a.date || "").split(".")[0];
      if (y !== lastY) { lastY = y; head = '<div class="al-year' + (y === "예정" ? " up" : "") + '">' + y + "</div>"; }
    }
    return head + albumCard(a);
  }).join("") || '<p style="color:var(--muted)">아직 등록된 곡이 없어요.</p>';
}

if (albumBox) {
  if (albumTabs) {

    const KINDS = [["", "전체"], ["release", "발매"], ["feature", "참여곡"]];
    const renderAlbumPage = function () {
      const h = location.hash.replace("#", "");
      const k = (h === "release" || h === "feature") ? h : "";
      albumTabs.innerHTML = KINDS.map(function (x) {
        const n = SORTED.filter(function (a) { return !x[0] || a.kind === x[0]; }).length;
        return '<a href="#' + x[0] + '"' + (x[0] === k ? ' aria-current="page"' : "") + (x[0] ? "" : ' style="--c:#bdbdc4"') + "><i></i><b>" + x[1] + "</b><span>" + n + "</span></a>";
      }).join("");
      drawAlbums(k);
    };
    window.addEventListener("hashchange", renderAlbumPage);
    renderAlbumPage();
  } else {
    drawAlbums("release");
  }

  /* 곡 페이지(song-data.js)가 있는 곡이면 팝업에 "기록 ›" 링크를 붙여요 */
  function songKey(t) {
    if (typeof SONGS === "undefined") return "";
    return Object.keys(SONGS).filter(function (k) { return SONGS[k].title === t; })[0] || "";
  }
  function albumSong(a) {
    if (typeof SONGS === "undefined") return "";
    return Object.keys(SONGS).filter(function (k) { return SONGS[k].album === a.title; })[0] || "";
  }
  function backHTML(a) {
    const list = a.tracks || [];
    const rows = a.kind === "feature"
      ? [["ARTIST", a.artist], ["ALBUM", a.album], ["DATE", a.date]]
      : [["ARTIST", a.artist || "JUNG KOOK"], ["DATE", a.date], [a.first ? "처음 공개" : "", a.first || ""], ["TRACKS", list.length > 1 ? list.length + "곡" : ""]];
    return ticketFace({
      label: a.kind === "feature" ? "참여곡" : a.type,
      title: a.title,
      thumb: '<img class="tth" src="' + a.image + '" alt="" onerror="this.style.display=\'none\'">',
      rows: rows.filter(function (r) { return r[0]; }),
      list: list.length ? list.map(function (t) {
        const o = typeof t === "string" ? { t: t } : t;
        const sk = songKey(o.t);
        return "<li>" + o.t + (o.tag ? '<em class="tg">' + o.tag + "</em>" : "") + (sk ? '<a class="tg-rec" href="song.html#' + sk + '">기록 ›</a>' : "") + "</li>";
      }).join("") : "",
      link: albumSong(a) ? "song.html#" + albumSong(a) : "", linkText: "곡 기록 보기 ›"
    }).replace("</dl>", (a.note ? '</dl><p class="tk-note">' + a.note + "</p>" : "</dl>") + (list.length ? "" : '<div class="nos">수록곡 정보는 준비 중이에요.</div>'));
  }

  function openAlbum(card) {
    const a = ALL_ALBUMS[Number(card.dataset.i)];
    if (!a) return;
    Glass.open({
      card: card,
      target: card.querySelector(".cover"),
      front: '<img src="' + a.image + '" alt="" onerror="this.onerror=null;this.src=\'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7\'">',
      back: backHTML(a),
      shape: "ticket",
      W: Math.min(280, innerWidth - 48),
      H: Math.min(470, innerHeight - 80),
      unit: "곡"
    });
  }

  albumBox.addEventListener("click", function (e) {
    const card = e.target.closest(".card");
    if (card && !card.classList.contains("up")) openAlbum(card);
  });
  albumBox.addEventListener("keydown", function (e) {
    const card = e.target.closest(".card");
    if (card && !card.classList.contains("up") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openAlbum(card); }
  });
}

const slides = document.querySelectorAll(".slide");
const dots = document.getElementById("dots");

let current = 0;
let timer;

function go(n) {
  slides[current].classList.remove("on");
  dots.children[current].classList.remove("on");
  current = n;
  slides[current].classList.add("on");
  dots.children[current].classList.add("on");
}

function next() {
  go((current + 1) % slides.length);
}

function restart() {
  clearInterval(timer);
  timer = setInterval(next, 3000);
}

if (slides.length && dots) {
  slides.forEach(function (s, i) {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", (i + 1) + "번째 소식 보기");
    b.onclick = function () {
      go(i);
      restart();
    };
    dots.appendChild(b);
  });

  const hero = document.querySelector(".hero");
  if (hero) {
    hero.addEventListener("mouseenter", function () { clearInterval(timer); });
    hero.addEventListener("mouseleave", restart);
  }

  go(0);
  restart();
}

const awardBox = document.getElementById("awards");

function tierOf(w) {
  if (w.tier) return w.tier;
  if (w.items.some(function (t) { return t.indexOf("|") > -1; })) return "gold";
  if (/플래티넘|골드/.test(w.title + w.items.join(" "))) return "silver";
  return "bronze";
}

let stampSeq = 0;
const STAMP_TILT = [-14, 8, -6, -10, -4];

function stampOf(w) {
  const type = w.type || "trophy";
  const st = w.stamp || {};
  const hasHi = w.items.some(function (t) { return t.indexOf("|") > -1; });
  let top, mid, bot, color;
  if (type === "magazine") {
    top = "선정"; mid = w.rank || "#"; bot = w.mag || "MAGAZINE"; color = "green";
  } else if (type === "disc") {
    top = "앨범 인증"; mid = w.disc || "PLATINUM"; bot = "CERTIFIED " + w.items.length; color = "green";
  } else if (type === "chart") {
    top = "기록"; mid = (w.rank || "1") + "위"; bot = w.chart || "CHART"; color = "gold";
  } else {
    top = hasHi ? "대상 수상" : "수상";
    mid = hasHi ? "GRAND" : w.items.length + (w.items.length === 1 ? " AWARD" : " AWARDS");
    bot = w.org || "SAMPLE AWARDS";
    color = tierOf(w) === "gold" ? "gold" : "silver";
  }
  return { top: st.top || top, mid: st.mid || mid, bot: st.bot || bot, color: st.color || color };
}

function homeColor(w, s) {
  if (w.stamp && w.stamp.color) return w.stamp.color;
  const type = w.type || "trophy";
  if (type === "disc") return "green";
  if (type === "chart") return "gold";
  if (type === "magazine") return "silver";
  return s.color;
}

function stampCardHome(w, i) {
  const s = stampOf(w), id = stampSeq++;
  s.color = homeColor(w, s);
  const sub = w.items.map(function (t) { return t.split("|")[0]; })
                     .filter(function (t) { return t !== "…"; }).slice(0, 3).join(" · ");
  const n = w.date.length;
  const dsize = n > 10 ? 11 : (n > 7 ? 15.5 : 18);
  return `
    <article class="stamp ${s.color} home" data-ai="${awards.indexOf(w)}" tabindex="0" role="button" aria-label="${w.title} 자세히 보기" style="--r:${STAMP_TILT[i % STAMP_TILT.length]}deg">
      <svg viewBox="0 0 160 160" role="img" aria-label="${w.title}">
        <defs>
          <filter id="sg${id}" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${id % 9 + 2}" result="n"/>
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 6 -1.4" result="grain"/>
            <feComposite in="SourceGraphic" in2="grain" operator="in" result="chalk"/>
            <feGaussianBlur in="chalk" stdDeviation=".3"/>
          </filter>
          <path id="st${id}" d="M 25 80 A 55 55 0 0 1 135 80"/>
          <path id="sb${id}" d="M 20 80 A 60 60 0 0 0 140 80"/>
        </defs>
        <g class="ink" style="filter:url(#sg${id})">
          <circle cx="80" cy="80" r="76" stroke-width="3.4"/>
          <circle cx="80" cy="80" r="69" stroke-width="1.6"/>
          <g class="txt" text-anchor="middle">
            <text font-size="17" letter-spacing="6"><textPath href="#st${id}" startOffset="50%">${s.top}</textPath></text>
            <text font-size="9.5" letter-spacing="1.2" font-weight="800"><textPath href="#sb${id}" startOffset="50%">${s.bot}</textPath></text>
            <text x="80" y="65" font-size="10.5" letter-spacing="1.5">${s.mid}</text>
            <text x="80" y="${91 + (dsize > 16 ? 1 : 0)}" font-size="${dsize}" letter-spacing=".4" font-weight="800">${w.date}</text>
          </g>
          <path d="M 18 74 H 142 M 18 98 H 142" stroke-width="1.8"/>
        </g>
      </svg>
      <h3>${w.title}</h3>
      <p>${sub}</p>
    </article>`;
}

if (typeof CERTS !== "undefined" && typeof CERT_ORGS !== "undefined") {
  awards.forEach(function (w) {
    if (w.auto !== "cert") return;
    const orgs = CERT_ORGS.map(function (o) { return [o[2], CERTS.filter(function (c) { return c.org === o[0]; }).length]; })
      .filter(function (o) { return o[1]; }).sort(function (a, b) { return b[1] - a[1]; });
    const years = CERTS.map(function (c) { return +String(c.date || "").slice(0, 4); }).filter(Boolean);
    const y0 = Math.min.apply(null, years), y1 = Math.max.apply(null, years);
    w.title = "나라별 음반·음원 인증 " + CERTS.length + "건";
    w.items = orgs.map(function (o) { return o[0] + " " + o[1] + "건"; });
    w.date = y0 === y1 ? String(y0) : y0 + "~" + String(y1).slice(2);
    w.stamp = { top: "음반 인증", mid: CERTS.length + " CERTS", bot: orgs.length + " COUNTRIES", color: "green" };
  });
}

if (awardBox) {
  awardBox.innerHTML = awards.filter(function (w) { return w.home !== false; }).map(function (w, i) { return stampCardHome(w, i); }).join("");
}

if (awardBox && awards.some(function (w) { return w.auto === "billions"; })) {
  fetch("data/streams.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (db) {
    const a = db["6HaGTQPmzraVmaVxvz6EUc"]; if (!a) return;
    const VER = /remix|instrumental|acapella|a cappella|sped up|slowed|\bmix\b|band ver|alternate|extended/i;
    const list = Object.values(a.songs).filter(function (s) { return s.streams >= 1e9 && !VER.test(s.title); })
      .sort(function (x, y) { return y.streams - x.streams; });
    if (!list.length) return;
    awards.forEach(function (w, i) {
      if (w.auto !== "billions") return;
      w.title = "스포티파이 Billions Club " + list.length + "곡";
      w.items = list.map(function (s) { return s.title.replace(/\s*[\(\[][^\)\]]*[\)\]]/g, "").trim(); });
      w.stamp = Object.assign({}, w.stamp, { mid: list.length + (list.length === 1 ? " SONG" : " SONGS") });
      const el = awardBox.querySelector('.stamp[data-ai="' + i + '"]');
      if (el) el.outerHTML = stampCardHome(w, i);
    });
  }).catch(function () {});
}

const STAMP_COL = { gold: "var(--accent)", silver: "#dfe3e6", green: "#cfcfd4" };

function stampBack(w, svg) {
  const s = stampOf(w);
  const lis = w.items.filter(function (t) { return t !== "…"; }).map(function (t) {
    const p = t.split("|");
    return "<li>" + p[0] + (p[1] ? '<em class="tg">' + p[1] + "</em>" : "") + "</li>";
  }).join("");
  return ticketFace({
    label: s.top,
    title: w.title,
    thumb: '<div class="stm tth" style="--sc:' + STAMP_COL[s.color] + '">' + svg + "</div>",
    rows: [["DATE", w.date]],
    list: lis, bul: true,

    link: w.link || ((w.type || "trophy") === "trophy" ? "records.html#award-" + (w.area === "kr" ? "kr" : "global") : (w.type === "magazine" ? "records.html#pick" : "records.html")), linkText: "▶ 기록 보기"
  });
}

function openStamp(el) {
  const w = awards[Number(el.dataset.ai)];
  if (!w) return;
  const svgEl = el.querySelector("svg"), svg = svgEl.outerHTML;
  Glass.open({
    card: el,
    target: svgEl,
    bare: true,
    front: '<div class="stm" style="--sc:' + STAMP_COL[stampOf(w).color] + '">' + svg + "</div>",
    back: stampBack(w, svg),
    shape: "ticket",
    W: Math.min(280, innerWidth - 48),
    H: Math.min(440, innerHeight - 80),
    unit: "개"
  });
}

[document.getElementById("awards")].forEach(function (box) {
  if (!box) return;
  box.addEventListener("click", function (e) {
    const el = e.target.closest(".stamp");
    if (el) openStamp(el);
  });
  box.addEventListener("keydown", function (e) {
    const el = e.target.closest(".stamp");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openStamp(el); }
  });
});

const concerts = (typeof STAGES !== "undefined" ? STAGES : []).slice()
  .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })
  .map(function (x) {
    const v = (x.videos || [])[0];
    return { title: x.title, type: x.cat === "concert" ? "콘서트" : "공연", date: x.date, venue: x.venue, image: x.poster || "",
             link: v ? "https://www.youtube.com/watch?v=" + v : "" };
  });

const concertBox = document.getElementById("concerts");

function toneOf(c) {
  if (c.tone) return c.tone;
  if (c.type === "공연") return "gold";
  return "green";
}

function labelOf(c) {
  if (c.label) return c.label;
  if (c.type === "공연") return "PERFORMANCE";
  return "CONCERT TICKET";
}

if (concertBox) {
  concertBox.innerHTML = concerts.map(function (c, i) {
    const rows = [["DATE", c.date || c.year], ["VENUE", c.venue], ["TIME", c.time]]
      .filter(function (r) { return r[1]; })
      .map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; })
      .join("");

    return `
      <div class="tk ${toneOf(c)}" data-ci="${i}">
        <a class="ticket" href="${c.link || "stages.html"}">
          <span class="t-head">${labelOf(c)}</span>
          <h3>${c.title}</h3>
          <dl class="t-info">${rows}</dl>
          ${c.image ? `<div class="t-photo" data-src="${c.image}" style="--poster:url('${c.image}')"></div>` : ""}
        </a>
      </div>`;
  }).join("");
}

const TICKET_VARS = ["--paper1", "--paper2", "--ink", "--rule", "--sheen", "--photo-blend", "--photo-filter", "--photo-opacity", "--photo-empty"];

function openTicket(tk) {
  const c = concerts[Number(tk.dataset.ci)];
  if (!c) return;
  const tkEl = tk.querySelector(".ticket"), cs = getComputedStyle(tk);
  const vars = TICKET_VARS.map(function (k) { return k + ":" + cs.getPropertyValue(k).trim(); }).join(";");
  const W = Math.min(280, innerWidth - 48);
  Glass.open({
    card: tk,
    target: tkEl,
    bare: true,
    front: '<div class="ticket" style="width:100%;height:100%">' + tkEl.innerHTML + "</div>",
    frStyle: vars,
    back: ticketFace({
      label: labelOf(c), title: c.title,
      rows: [["DATE", c.date || c.year], ["VENUE", c.venue], ["TIME", c.time]],
      photo: c.image,
      link: c.link, linkText: "▶ 공연 보기"
    }),
    shape: "ticket",
    W: W, H: Math.min(470, innerHeight - 80, Math.round(W * 1.65))
  });
}

if (concertBox) {
  concertBox.addEventListener("click", function (e) {
    const tk = e.target.closest(".tk");
    if (!tk) return;
    e.preventDefault();
    openTicket(tk);
  });
}

(function () {
  const SPEED = 160;   // 흘러가는 속도(1초에 몇 px). 작을수록 천천히
  const HOLD  = 5000;  // 멈춰 있는 시간(ms)
  const IDLE  = 5000;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (document.getElementById("awards")) {
    [["albums", "albums-wrap"], ["awards", "awards-wrap"], ["concerts", "concerts-wrap"]].forEach(function (d) {
      const el = document.getElementById(d[0]);
      if (!el || el.classList.contains("wide") || el.parentElement.classList.contains(d[1])) return;
      const w = document.createElement("div");
      w.className = d[1];
      el.parentNode.insertBefore(w, el);
      w.appendChild(el);
    });
  }

  const lanes = [["awards", false], ["albums", false], ["concerts", true]]
    .map(function (d) { return [document.getElementById(d[0]), d[1]]; })
    .filter(function (d) {
      return d[0] && d[0].parentElement &&
             d[0].parentElement.matches(".albums-wrap, .awards-wrap, .concerts-wrap");
    })
    .map(function (d, idx) {
      const lane = d[0];
      const track = document.createElement("div");
      track.className = "track";
      while (lane.firstChild) track.appendChild(lane.firstChild);
      lane.appendChild(track);
      lane.style.cursor = "grab";
      const cards = d[1]
        ? Array.prototype.map.call(track.children, function (el) {
            return { el: el, a: 0, v: 0, k: 0.9 + Math.random() * 0.3 };
          })
        : [];
      return { lane: lane, track: track, cards: cards, idx: idx, x: 0, vx: 0, target: 0, min: 0 };
    });

  if (!lanes.length) return;

  const rest = function () { return 0; };
  const far  = function (L) { return L.min; };

  function measure() {
    lanes.forEach(function (L) {
      const cs = getComputedStyle(L.lane);
      const was = L.min;
      L.min = Math.min(0, L.lane.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - L.track.offsetWidth);
      L.target = Math.max(L.min, Math.min(0, L.target));
    });
  }
  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);

  /* 저절로 흐르는 건 공연 줄 하나만 (앨범·기록 줄은 멈춰 있고 손으로만 넘겨요) */
  const ONLY = lanes.findIndex(function (L) { return L.lane.id === "concerts"; });
  let autoRow = ONLY > -1 ? ONLY : 0, phase = "out", holdUntil = performance.now() + 1200, lastUser = -1e9, leg = null, hovering = false;

  function nextRow() {
    if (ONLY > -1) return ONLY;
    for (let k = 1; k <= lanes.length; k++) {
      const r = (autoRow + k) % lanes.length;
      if (lanes[r].min < 0) return r;
    }
    return autoRow;
  }

  lanes.forEach(function (L) {
    let down = null, moved = false, lastX = 0, lastT = 0, vel = 0;

    L.lane.addEventListener("mouseenter", function () { hovering = true; });
    L.lane.addEventListener("mouseleave", function () { hovering = false; });
    L.lane.addEventListener("dragstart", function (e) { e.preventDefault(); });

    L.lane.addEventListener("pointerdown", function (e) {
      down = { x: e.clientX, t: L.target };
      moved = false; lastX = e.clientX; lastT = performance.now(); vel = 0;
    });
    L.lane.addEventListener("pointermove", function (e) {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        try { L.lane.setPointerCapture(e.pointerId); } catch (_) {}
        L.lane.style.cursor = "grabbing";
      }
      if (moved) {
        L.target = Math.max(L.min - 40, Math.min(40, down.t + dx));
        const n = performance.now();
        vel = (e.clientX - lastX) / Math.max(1, n - lastT) * 1000;
        lastX = e.clientX; lastT = n; lastUser = n;
      }
    });
    function up() {
      if (!down) return;
      down = null;
      L.lane.style.cursor = "grab";
      if (moved) {
        L.target = Math.max(L.min, Math.min(0, L.target + vel * 0.25));
        lastUser = performance.now();
        L.dragged = true;
        setTimeout(function () { L.dragged = false; }, 0);
      }
    }
    L.lane.addEventListener("pointerup", up);
    L.lane.addEventListener("pointercancel", up);
    L.lane.addEventListener("click", function (e) {
      if (L.dragged) { e.stopPropagation(); e.preventDefault(); }
    }, true);
    L.lane.addEventListener("wheel", function (e) {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx || L.min === 0) return;
      e.preventDefault();
      L.target = Math.max(L.min, Math.min(0, L.target - dx));
      lastUser = performance.now();
    }, { passive: false });
  });

  /* 저절로 흐르기 끔. 대신 양옆 화살표: 마우스를 대면 그쪽으로 천천히, 누르면 한 화면씩 */
  const AUTO = false;
  const PUSH = 260; // 화살표에 마우스 댔을 때 움직이는 속도(1초에 몇 px)
  lanes.forEach(function (L) {
    const box = L.lane.parentNode;
    L.push = 0;
    L.arrows = [-1, 1].map(function (dir) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lane-arrow " + (dir < 0 ? "prev" : "next");
      b.setAttribute("aria-label", dir < 0 ? "이전" : "다음");
      b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + (dir < 0 ? "M15 6l-6 6l6 6" : "M9 6l6 6l-6 6") + '"/></svg>';
      b.addEventListener("mouseenter", function () { L.push = dir; });
      b.addEventListener("mouseleave", function () { L.push = 0; });
      b.addEventListener("click", function () {
        L.target = Math.max(L.min, Math.min(0, L.target - dir * L.lane.clientWidth * 0.8));
        lastUser = performance.now();
      });
      box.appendChild(b);
      return b;
    });
  });

  /* 폰: 줄마다 아래 점 표시 (어디쯤 보고 있는지). 점은 최대 8개 */
  lanes.forEach(function (L) {
    const n = Math.min(8, L.track.children.length);
    if (n < 2) return;
    L.dots = document.createElement("div");
    L.dots.className = "lane-dots";
    L.dots.innerHTML = new Array(n + 1).join("<i></i>");
    L.lane.parentNode.appendChild(L.dots);
    L.dotAt = -1;
  });

  let last = performance.now();
  function frame(n) {
    const dt = Math.min(0.033, (n - last) / 1000);
    last = n;
    const A = lanes[autoRow];

    if (reduce || hovering || window.__modalOpen || n - lastUser <= IDLE) {
      leg = null;
    } else if (AUTO && A.min < 0 && n > holdUntil) {

      const goal = phase === "out" ? far(A) : rest(A);
      if (!leg) leg = { from: A.target, goal: goal, t0: n, dur: Math.max(300, Math.abs(goal - A.target) / SPEED * 1000) };
      const u = Math.min(1, (n - leg.t0) / leg.dur);
      const ease = u * u * (3 - 2 * u);
      A.target = leg.from + (leg.goal - leg.from) * ease;
      if (u >= 1) {
        leg = null;
        holdUntil = n + HOLD;
        if (phase === "out") {
          phase = "back";
        } else {
          phase = "out";
          lanes.forEach(function (o) { if (o !== A) o.target = rest(o); });
          autoRow = nextRow();
        }
      }
    }

    lanes.forEach(function (L) {
      if (L.push) L.target = Math.max(L.min, Math.min(0, L.target - L.push * PUSH * dt));
      L.arrows[0].classList.toggle("off", L.target >= -1);
      L.arrows[1].classList.toggle("off", L.target <= L.min + 1);
      const ax = (L.target - L.x) * 300 - L.vx * 35;
      L.vx += ax * dt;
      L.x += L.vx * dt;
      L.track.style.transform = "translateX(" + L.x + "px)";
      if (L.dots) {
        const n = L.dots.children.length, at = L.min < 0 ? Math.round(Math.min(1, L.target / L.min) * (n - 1)) : 0;
        if (at !== L.dotAt) { L.dotAt = at; Array.prototype.forEach.call(L.dots.children, function (d, j) { d.classList.toggle("on", j === at); }); }
      }
      L.cards.forEach(function (c) {
        const acc = -(c.a * 60 * c.k) - c.v * 2.2 - ax * 0.15;
        c.v += acc * dt;
        c.a = Math.max(-22, Math.min(22, c.a + c.v * dt));
        c.el.style.transform = L.lane.id === "concerts" ? "" : "rotate(calc(var(--tilt, 0deg) + " + c.a + "deg))";
      });
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

(function () {
  const targets = Array.prototype.filter.call(document.querySelectorAll(".card, .award"), function (el) {
    return !el.closest(".track");
  }).concat(Array.prototype.slice.call(document.querySelectorAll(".albums-wrap, .awards-wrap, .concerts-wrap")));
  if (!("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(function (el, i) {
    el.classList.add("reveal");
    el.style.setProperty("--d", (i % 6) * 60 + "ms");
    io.observe(el);
  });
})();

/* 공연 카드: 포스터 파일이 없으면 빈 사진 칸을 지워요 */
document.querySelectorAll(".t-photo[data-src]").forEach(function (el) {
  var im = new Image();
  im.onerror = function () { el.remove(); };
  im.src = el.getAttribute("data-src");
});
