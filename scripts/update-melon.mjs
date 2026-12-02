import fs from "fs";

const FILE = process.env.MELON_FILE || "data/melon.json";   // 테스트할 때만 다른 파일로 바꿔요 (test-charts.yml)
const MATCH = process.env.MATCH_TEST ? new RegExp(process.env.MATCH_TEST, "i") : /정국|jung\s?kook|jungkook/i;   // 테스트할 때만 다른 가수로 바꿔요
// 가수 이름에 정국이 없는 참여곡: 곡 제목을 여기에 적으면 같이 기록해요 (대소문자 상관없음, 일부만 적어도 돼요)
const EXTRA = ["Love is Blind"];
const isJK = (c) => MATCH.test(c.artist ?? "") || MATCH.test(c.title ?? "") ||
  EXTRA.some((t) => String(c.title ?? "").toLowerCase().includes(t.toLowerCase()));
const KEEP_MS = 6 * 60 * 60 * 1000;
const HISTORY_HOURS = 24 * 14;

async function getChart() {
  if (process.env.MELON_MOCK) return JSON.parse(fs.readFileSync(process.env.MELON_MOCK, "utf8"));
  const m = await import("melona");
  const MelonChart = m.MelonChart ?? m.default?.MelonChart;
  if (!MelonChart) throw new Error("melona 에서 MelonChart 를 못 찾았어요. 패키지 버전을 확인해 주세요.");
  const chart = new MelonChart({ timeout: 20000, retryOptions: { maxRetries: 3, baseDelay: 2000 } });
  return await chart.getChart();
}

const now = new Date();
const kst = new Date(now.getTime() + 9 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 16);
const hourKey = kst.slice(0, 13);

const list = await getChart();
if (!Array.isArray(list) || list.length < 50) {
  console.error("차트 응답이 이상해요 (곡 수:", Array.isArray(list) ? list.length : typeof list, ")");
  process.exit(1);
}

const prev = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : null;
const db = prev ?? { since: kst, checked: kst, checkedAt: now.toISOString(), songs: {} };
const before = JSON.stringify(db.songs);
db.charts ??= {};
const beforeCharts = JSON.stringify(db.charts);
for (const k of Object.keys(db.charts)) { if (k === "top") delete db.charts[k]; else delete db.charts[k].all; }   // 예전에 저장한 전체 100곡 순위는 지워요 (정국 곡·참여곡만 저장)

for (const s of Object.values(db.songs)) s.rank = null;

for (const c of list) {
  if (!isJK(c)) continue;
  const id = String(c.songNo);
  const s = db.songs[id] ?? { title: c.title, artist: c.artist, album: c.album, firstSeen: kst, peak: null };
  s.title = c.title; s.artist = c.artist; s.album = c.album; s.img = c.albumImg;
  s.likeCnt = c.likeCnt;
  s.rank = c.rank;
  s.lastSeen = kst;
  if (!s.peak || c.rank < s.peak.rank) s.peak = { rank: c.rank, at: kst };
  (s.history ??= {})[hourKey] = c.rank;
  db.songs[id] = s;
}

for (const s of Object.values(db.songs)) {
  if (s.rank == null) (s.history ??= {})[hourKey] = null;
  const ks = Object.keys(s.history ?? {}).sort();
  for (const k of ks.slice(0, Math.max(0, ks.length - HISTORY_HOURS))) delete s.history[k];
}

/* 일간 차트: 하루 한 번, 오후 1시가 지나면 멜론 일간 TOP100 페이지를 읽어서 정국 곡 순위를 저장해요.
   멜론 일간 차트는 전날 기준이라 날짜는 "어제"로 적어요. 실패해도 실시간 저장에는 영향이 없어요. */
async function getDaily() {
  const res = await fetch("https://www.melon.com/chart/day/index.htm", {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "Accept-Language": "ko-KR,ko;q=0.9" },
  });
  if (!res.ok) throw new Error("일간 차트 응답 " + res.status);
  const html = await res.text();
  const rows = [];
  const re = /<tr[^>]*class="lst(?:50|100)"[^>]*data-song-no="(\d+)"[\s\S]*?<\/tr>/g;
  let m;
  while ((m = re.exec(html))) {
    const row = m[0];
    const rank = Number((row.match(/<span class="rank\s*">\s*(\d+)/) || [])[1]);
    const strip = (t) => (t || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const title = strip((row.match(/class="ellipsis rank01">([\s\S]*?)<\/div>/) || [])[1]);
    const artist = strip((row.match(/class="ellipsis rank02">([\s\S]*?)<\/span>/) || [])[1]);
    if (rank) rows.push({ songNo: m[1], rank, title, artist });
  }
  return rows;
}

const kstHour = Number(kst.slice(11, 13));
const yday = new Date(now.getTime() + 9 * 3600 * 1000 - 24 * 3600 * 1000).toISOString().slice(0, 10);
if (kstHour >= 13 && db.dailyDate !== yday) {
  try {
    const daily = await getDaily();
    if (daily.length < 50) throw new Error("일간 곡 수가 이상해요: " + daily.length);
    const seen = new Set();
    for (const c of daily) {
      const id = String(c.songNo);
      if (!db.songs[id] && !isJK(c)) continue;
      const s = db.songs[id] ?? { title: c.title, artist: c.artist, firstSeen: kst, peak: null, rank: null };
      (s.daily ??= {})[yday] = c.rank;
      db.songs[id] = s; seen.add(id);
    }
    for (const [id, s] of Object.entries(db.songs)) if (!seen.has(id)) (s.daily ??= {})[yday] = null;
    db.dailyDate = yday;
    console.log("일간 저장:", yday, seen.size + "곡");
  } catch (e) {
    console.error("일간 차트 실패 (실시간은 계속 저장해요):", e.message);
  }
}


/* HOT100 · 주간 · 월간 · 연간: 멜론 차트 페이지를 읽어서 정국 곡 + 참여곡 순위만 db.charts 에 저장해요.
   HOT100 은 실행할 때마다, 주간·월간·연간은 하루 한 번(오후 1시 이후)만 읽어요.
   하나가 실패해도 실시간·일간 저장에는 영향이 없어요. (일간은 위에서 따로 처리해요) */
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "Accept-Language": "ko-KR,ko;q=0.9" };
const strip = (t) => (t || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const CHARTS = {
  hot100: { url: "https://www.melon.com/chart/hot100/index.htm", keep: 1, daily: false },
  week:   { url: "https://www.melon.com/chart/week/index.htm",   keep: 12, daily: true },
  month:  { url: "https://www.melon.com/chart/month/index.htm",  keep: 12, daily: true },
  year:   { url: "https://www.melon.com/chart/age/index.htm?chartType=YE&chartGenre=KPOP", keep: 5, daily: true },
};

async function getPage(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error("응답 " + res.status);
  const html = await res.text();
  const rows = [];
  const re = /<tr[^>]*data-song-no="(\d+)"[^>]*>[\s\S]*?<\/tr>/g;
  let m;
  while ((m = re.exec(html))) {
    const row = m[0];
    const rank = Number((row.match(/<span class="rank\s*">\s*(\d+)/) || [])[1]);
    const title = strip((row.match(/class="ellipsis rank01">([\s\S]*?)<\/div>/) || [])[1]);
    const artist = strip((row.match(/class="ellipsis rank02">([\s\S]*?)<\/span>/) || [])[1]);
    const img = (row.match(/<img[^>]+src="([^"]+)"/) || [])[1] || "";
    if (rank) rows.push({ songNo: m[1], rank, title, artist, img });
  }
  return { rows, text: strip(html) };
}

function periodLabel(kind, text) {
  if (kind === "week") {
    const r = text.match(/(\d{4})\.(\d{2})\.(\d{2})\s*[~-]\s*(\d{4})\.(\d{2})\.(\d{2})/);
    if (r) return `${r[1]}-${r[2]}-${r[3]}~${r[4]}-${r[5]}-${r[6]}`;
  }
  if (kind === "month") {
    const d = new Date(now.getTime() + 9 * 3600 * 1000);
    d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 1);
    return d.toISOString().slice(0, 7);
  }
  if (kind === "year") return kst.slice(0, 4);
  return kst.slice(0, 10);
}

for (const [kind, cfg] of Object.entries(CHARTS)) {
  const c = db.charts[kind] ??= { periods: {} };
  if (cfg.daily && !(kstHour >= 13 && c.fetched !== kst.slice(0, 10))) continue;
  try {
    const { rows, text } = await getPage(cfg.url);
    if (rows.length < 50) throw new Error("곡 수가 이상해요: " + rows.length);
    const items = {};
    for (const r of rows) {
      if (!db.songs[r.songNo] && !isJK(r)) continue;
      items[r.songNo] = { rank: r.rank, title: r.title, artist: r.artist, img: r.img };
    }
    const label = cfg.daily ? periodLabel(kind, text) : "latest";
    if (JSON.stringify(c.periods[label]) !== JSON.stringify(items)) {
      c.periods[label] = items;
      c.at = kst;
    }
    if (cfg.daily) c.fetched = kst.slice(0, 10);
    /* HOT100 은 곡 상세 그래프용으로 시간별 순위를 곡마다 쌓아요. 한 번도 오른 적 없는 곡은 기록을 만들지 않고, 오른 적 있는 곡이 빠지면 null 로 적어요 */
    if (kind === "hot100") {
      const hist = (c.history ??= {});
      for (const id of new Set([...Object.keys(hist), ...Object.keys(items)])) {
        const h = (hist[id] ??= {});
        h[hourKey] = items[id] ? items[id].rank : null;
        const hk = Object.keys(h).sort();
        for (const k of hk.slice(0, Math.max(0, hk.length - HISTORY_HOURS))) delete h[k];
      }
    }
    const ks = Object.keys(c.periods).sort();
    for (const k of ks.slice(0, Math.max(0, ks.length - cfg.keep))) delete c.periods[k];
    console.log(`${kind} 저장:`, label, Object.keys(items).length + "곡");
  } catch (e) {
    console.error(`${kind} 차트 실패 (나머지는 계속 저장해요):`, e.message);
  }
}

const changed = JSON.stringify(db.songs) !== before || JSON.stringify(db.charts) !== beforeCharts;
const stale = !prev?.checkedAt || now - new Date(prev.checkedAt) > KEEP_MS;
if (!changed && !stale) { console.log("바뀐 것 없음 — 저장 안 함"); process.exit(0); }

db.checked = kst; db.checkedAt = now.toISOString();
fs.mkdirSync("data", { recursive: true });
fs.writeFileSync(FILE, JSON.stringify(db, null, 1));
console.log(`저장: 정국 곡 ${Object.values(db.songs).filter((s) => s.rank).length}곡 차트인 / 기록 ${Object.keys(db.songs).length}곡`);
