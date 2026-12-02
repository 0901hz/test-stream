/* update-ranks.mjs : 지니 · 벅스 · 플로 실시간 TOP100 에서 정국 곡 + 참여곡 순위를 data/ranks.json 에 저장해요.
   멜론(update-melon.mjs)과 따로 돌아요. 하나가 실패해도 나머지는 계속 저장하고, 전부 실패하면 오류로 끝내요.
   처음엔 Actions 에서 "Run workflow" 로 한 번 돌려서 로그에 서비스별 곡 수와 1위 곡이 나오는지 확인하세요. */
import fs from "fs";

const FILE = process.env.RANKS_FILE || "data/ranks.json";   // 테스트할 때만 다른 파일로 바꿔요
const MATCH = process.env.MATCH_TEST ? new RegExp(process.env.MATCH_TEST, "i") : /정국|jung\s?kook|jungkook/i;   // 테스트할 때만 다른 가수로 바꿔요
// 가수 이름에 정국이 없는 참여곡: 곡 제목을 적어요 (update-melon.mjs 와 같은 목록으로 맞춰 주세요)
const EXTRA = ["Love is Blind"];
const isJK = (c) => MATCH.test(c.artist ?? "") || MATCH.test(c.title ?? "") ||
  EXTRA.some((t) => String(c.title ?? "").toLowerCase().includes(t.toLowerCase()));
const KEEP_MS = 6 * 60 * 60 * 1000;
const HISTORY_HOURS = 24 * 14;
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "Accept-Language": "ko-KR,ko;q=0.9" };
const strip = (t) => (t || "").replace(/\s+/g, " ").trim();
const abs = (u) => (!u ? "" : u.startsWith("//") ? "https:" + u : u);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const now = new Date();
const kst = new Date(now.getTime() + 9 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 16);
const hourKey = kst.slice(0, 13);
const ymd = kst.slice(0, 10).replace(/-/g, "");
const hh = kst.slice(11, 13);

async function get(url, json = false) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error("응답 " + res.status);
  return json ? res.json() : res.text();
}
async function cheerioLoad(html) { const m = await import("cheerio"); return (m.load ?? m.default.load)(html); }

/* ---- 서비스별 TOP100 읽기: [{ id, rank, title, artist, img }] ---- */
async function getFlo() {
  const j = await get("https://www.music-flo.com/api/display/v1/browser/chart/1/track/list?size=100", true);
  const list = j?.data?.trackList ?? [];
  return list.map((t, i) => ({
    id: String(t.id), rank: i + 1, title: strip(t.name),
    artist: (t.artistList ?? []).map((a) => a.name).join(", "),
    img: abs(t.album?.imgList?.[0]?.url),
  }));
}
async function getGenie() {
  const out = [];
  for (const pg of [1, 2]) {
    const html = await get(`https://www.genie.co.kr/chart/top200?ditc=D&ymd=${ymd}&hh=${hh}&rtm=Y&pg=${pg}`);
    const $ = await cheerioLoad(html);
    $("tr.list").each((_, el) => {
      const tr = $(el);
      const id = tr.attr("songid");
      const rank = parseInt(tr.find("td.number").first().text(), 10);
      if (!id || !rank) return;
      out.push({ id: String(id), rank, title: strip(tr.find("a.title").first().text()), artist: strip(tr.find("a.artist").first().text()), img: abs(tr.find("a.cover img, td a img").first().attr("src")) });
    });
    if (pg === 1) await sleep(1500);
  }
  return out;
}
async function getBugs() {
  const html = await get("https://music.bugs.co.kr/chart");
  const $ = await cheerioLoad(html);
  const out = [];
  $("table.trackList tbody tr").each((_, el) => {
    const tr = $(el);
    const id = tr.attr("trackId");
    const rank = parseInt(tr.find("div.ranking strong").first().text(), 10);
    if (!id || !rank) return;
    out.push({ id: String(id), rank, title: strip(tr.find("p.title a").first().text()), artist: strip(tr.find("p.artist a").first().text()), img: abs(tr.find("a.thumbnail img").first().attr("src")) });
  });
  return out;
}
const SERVICES = { genie: { name: "지니", read: getGenie }, bugs: { name: "벅스", read: getBugs }, flo: { name: "플로", read: getFlo } };

/* ---- 저장 ---- */
const prev = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : null;
const db = prev ?? { since: kst, checked: kst, checkedAt: now.toISOString(), services: {} };
db.services ??= {};
const before = JSON.stringify(db.services);
let ok = 0;

for (const [key, cfg] of Object.entries(SERVICES)) {
  try {
    const list = await cfg.read();
    if (list.length < 50) throw new Error("곡 수가 이상해요: " + list.length);
    ok++;
    console.log(`${cfg.name}: ${list.length}곡 · 1위 ${list[0].title} - ${list[0].artist}`);   // 확인용 로그
    const sv = (db.services[key] ??= { name: cfg.name, songs: {} });
    const b = JSON.stringify(sv.songs);
    for (const s of Object.values(sv.songs)) s.rank = null;
    for (const c of list) {
      if (!isJK(c)) continue;
      const s = sv.songs[c.id] ?? { firstSeen: kst, peak: null };
      s.title = c.title; s.artist = c.artist; s.img = c.img; s.rank = c.rank; s.lastSeen = kst;
      if (!s.peak || c.rank < s.peak.rank) s.peak = { rank: c.rank, at: kst };
      (s.history ??= {})[hourKey] = c.rank;
      sv.songs[c.id] = s;
    }
    for (const s of Object.values(sv.songs)) {
      if (s.rank == null) (s.history ??= {})[hourKey] = null;
      const ks = Object.keys(s.history ?? {}).sort();
      for (const k of ks.slice(0, Math.max(0, ks.length - HISTORY_HOURS))) delete s.history[k];
    }
    if (JSON.stringify(sv.songs) !== b) sv.at = kst;
    console.log(`  정국 곡 ${Object.values(sv.songs).filter((s) => s.rank).length}곡 차트인`);
  } catch (e) {
    console.error(`${cfg.name} 실패 (나머지는 계속 저장해요):`, e.message);
  }
}

if (!ok) { console.error("세 서비스 모두 실패했어요."); process.exit(1); }
const changed = JSON.stringify(db.services) !== before;
const stale = !prev?.checkedAt || now - new Date(prev.checkedAt) > KEEP_MS;
if (!changed && !stale) { console.log("바뀐 것 없음 — 저장 안 함"); process.exit(0); }
db.checked = kst; db.checkedAt = now.toISOString();
fs.mkdirSync("data", { recursive: true });
fs.writeFileSync(FILE, JSON.stringify(db, null, 1));
console.log("저장:", FILE);
