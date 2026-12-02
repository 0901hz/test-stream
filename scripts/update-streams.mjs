import fs from "fs";
import * as cheerio from "cheerio";

const ARTISTS = {
  "6HaGTQPmzraVmaVxvz6EUc": "Jung Kook",
};
const FILE = "data/streams.json";
const num = (s) => Number(s.replace(/[^\d]/g, ""));

const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};

for (const [id, name] of Object.entries(ARTISTS)) {
  const res = await fetch(`https://kworb.net/spotify/artist/${id}_songs.html`, {
       headers: { "User-Agent": "my-archive-bot (personal fan site, once a day)" },
  });
  if (!res.ok) { console.error(id, res.status); continue; }
  const $ = cheerio.load(await res.text());

  const m = $.text().match(/Last updated:\s*(\d{4})\/(\d{2})\/(\d{2})/);
  if (!m) { console.error("업데이트 날짜 못 찾음", id); continue; }
  const date = `${m[1]}-${m[2]}-${m[3]}`;

  const songs = {};
  $("table tr").each((_, tr) => {
    const a = $(tr).find('a[href*="open.spotify.com/track/"]').first();
    if (!a.length) return;
    const tds = $(tr).find("td");
    const trackId = a.attr("href").split("/track/")[1];
    songs[trackId] = {
      title: a.text().trim(),
      feature: $(tds[0]).text().trim().startsWith("*"),
      streams: num($(tds[1]).text()),
      daily: num($(tds[2]).text()),
    };
  });

  if (!Object.keys(songs).length) { console.error("곡 0개", id); continue; }

  /* 나라별 스포티파이 차트 최고 순위: 곡 페이지(kworb.net/spotify/track/곡ID.html)의 주간 표 · 일간 표에서 "Peak" 줄을 읽어요.
     차트에 오른 적 있는 곡(아티스트 페이지에 있는 곡)만, 1초 간격으로 읽어요. 실패해도 누적 스트리밍은 그대로 저장해요 */
  const PEAK = ["Global", "KR", "US", "JP", "GB"];
  const VER = /remix|instrumental|acapella|a cappella|sped up|slowed|\bmix\b|band ver|alternate|extended/i;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const UA = { headers: { "User-Agent": "my-archive-bot (personal fan site, once a day)" } };
  const day = (t) => { const m = String(t).match(/(\d{4})\/(\d{2})\/(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
  try {
    const r0 = await fetch(`https://kworb.net/spotify/artist/${id}.html`, UA);
    const charted = new Set();
    if (r0.ok) {
      const $a = cheerio.load(await r0.text());
      $a('a[href*="/track/"]').each((_, el) => charted.add($a(el).attr("href").split("/track/")[1].replace(".html", "")));
    }
    for (const tid of charted) {
      if (!songs[tid] || VER.test(songs[tid].title)) continue;
      await sleep(1000);
      const r = await fetch(`https://kworb.net/spotify/track/${tid}.html`, UA);
      if (!r.ok) continue;
      const $t = cheerio.load(await r.text());
      const peaks = {};
      $t("table").each((_, tb) => {
        const rows = $t(tb).find("tr");
        const head = rows.first().find("th, td").map((_, c) => $t(c).text().trim()).get();
        if (!head.includes("Global")) return;
        let peakRow = null; const dates = [];
        rows.slice(1).each((_, tr) => {
          const first = $t(tr).find("td").first().text().trim();
          if (first === "Peak") peakRow = $t(tr).find("td").map((_, c) => $t(c).text().trim()).get();
          else if (!isNaN(day(first)) && dates.length < 2) dates.push(day(first));
        });
        if (!peakRow) return;
        const kind = dates.length === 2 && Math.abs(dates[1] - dates[0]) >= 6 * 864e5 ? "weekly" : "daily";   // 날짜 간격이 7일이면 주간
        const pk = {};
        for (const code of PEAK) {
          const i = head.indexOf(code);
          const n = i >= 0 ? parseInt(String(peakRow[i]).replace(/[^\d].*$/, ""), 10) : NaN;
          if (n > 0) pk[code] = n;
        }
        if (Object.keys(pk).length) peaks[kind] = pk;
      });
      if (Object.keys(peaks).length) songs[tid].peaks = peaks;
    }
  } catch (e) { console.error("최고 순위 못 읽음", e.message); }

  const prev = db[id]?.songs ?? {};
  for (const [tid, s] of Object.entries(songs)) {
    s.history = { ...(prev[tid]?.history ?? {}), [date]: s.streams };

    const p = prev[tid];
    if (p?.billion) s.billion = p.billion;
    else if (p && p.streams < 1e9 && s.streams >= 1e9) s.billion = date;
  }
  db[id] = { name, date, songs };
}

fs.mkdirSync("data", { recursive: true });
fs.writeFileSync(FILE, JSON.stringify(db, null, 1));
