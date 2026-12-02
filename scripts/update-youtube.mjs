/* 유튜브 MV 조회수를 하루 한 번 저장해요 (data/youtube.json).
   영상 목록은 video-data.js 의 id 를 그대로 읽어요. API 키는 GitHub 비밀값(YT_KEY)에서 가져와요. */
import fs from "fs";

const KEY = process.env.YT_KEY;
if (!KEY) { console.error("YT_KEY 비밀값이 없어요. 저장소 Settings › Secrets 에 넣어 주세요."); process.exit(1); }

const FILE = "data/youtube.json";
const KEEP_DAYS = 60;   // 날짜별 기록은 최근 60일만 남겨요

const src = fs.readFileSync("video-data.js", "utf8");
const ids = [...new Set([...src.matchAll(/\bid:\s*"([^"]+)"/g)].map((m) => m[1]).filter(Boolean))];
const day = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);   // 한국 날짜
const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : { videos: {} };

for (let i = 0; i < ids.length; i += 50) {
  const part = ids.slice(i, i + 50);
  const res = await fetch("https://www.googleapis.com/youtube/v3/videos?part=statistics&id=" + part.join(",") + "&key=" + KEY);
  const j = await res.json();
  if (!j.items) { console.error("유튜브 응답 오류:", JSON.stringify(j.error || j).slice(0, 300)); process.exit(1); }
  for (const it of j.items) {
    const v = (db.videos[it.id] ??= { daily: {} });
    v.daily[day] = Number(it.statistics.viewCount);
    const ks = Object.keys(v.daily).sort();
    for (const k of ks.slice(0, Math.max(0, ks.length - KEEP_DAYS))) delete v.daily[k];
  }
}

db.checked = day;
fs.mkdirSync("data", { recursive: true });
fs.writeFileSync(FILE, JSON.stringify(db, null, 1));
console.log("저장:", day, ids.length + "개 영상");
