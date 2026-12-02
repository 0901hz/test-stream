/* awards-data.js : 수상·기록 목록 (여기만 고치면 돼요)
   홈(index.html)과 전체보기(awards.html)가 같이 써요. 두 페이지 모두 script.js 보다 먼저 불러와야 해요. */
/* 3) 수상·기록 — 종류(type)에 따라 모양이 달라져요
   type: "trophy"(트로피) | "magazine"(책자) | "disc"(인증 디스크) | "chart"(차트·기록)   ← 안 쓰면 trophy
   · magazine : mag(매거진 이름), rank("#87"), cover(표지 문구)
   · disc     : disc(디스크 글자, 기본 PLATINUM)
   · chart    : chart(작은 글자, 기본 CHART), rank("1")
   · tier: "gold" | "silver" | "bronze" 로 색을 직접 정할 수 있어요 (트로피·디스크 색)
   · items 에서 "문구|강조" 로 쓰면 강조 뱃지가 붙어요
   · area: "kr" = 국내 시상식 (수상·기록 페이지에서 국내/해외로 나눠 보여줘요. 안 쓰면 해외 시상식) */
// 수상 추가 방법: 아래 줄 하나를 복사해서 제목, 항목, 날짜만 바꾸세요. 따옴표와 쉼표를 지우지 마세요.
// 홈 도장은 이 목록 순서대로 나와요. 눈에 띄는 기록을 앞에 두세요.
// home: false 를 적으면 홈 도장에는 안 나오고 수상·기록 페이지에만 나와요.
// link: 도장을 눌렀을 때 "기록 보기" 버튼이 갈 곳 (없으면 수상·기록 첫 화면)
// auto: "cert" 는 cert-data.js 의 인증 건수·나라 수를, "billions" 는 data/streams.json 의 10억 넘은 곡 수를 자동으로 세서 도장에 넣어요.
const awards = [
  { type: "chart", title: "Billboard Hot 100 1위", items: ["Seven (feat. Latto)|1위", "15주 차트인", "솔로 커리어 하이"],
    date: "2023", chart: "BILLBOARD HOT 100", rank: "1", stamp: { top: "빌보드", mid: "1위", color: "gold" }, link: "records.html#chart-billboard" },
  { type: "chart", title: "음악방송 1위 18관왕", items: ["Seven 13회", "3D 3회", "Standing Next to You 2회"], date: "2023", link: "records.html#award-music",
    stamp: { top: "음악방송", mid: "18 WINS", bot: "MUSIC SHOW", color: "gold" } },
  { type: "chart", auto: "billions", title: "스포티파이 Billions Club 4곡", items: ["Seven", "Standing Next to You", "3D", "Left and Right"], date: "SPOTIFY", link: "records.html#record-spotify",
    stamp: { top: "10억 스트리밍", mid: "4 SONGS", bot: "BILLIONS CLUB", color: "green" } },
  { type: "chart", title: "기네스 세계 기록 5건", sub: "현재 보유 4건 · 과거 보유 1건",
    items: ["Seven 남성 주간 최다 스트리밍", "Seven 남성 최단 1억 스트리밍 (8일)", "Seven 남성 최단 10억 스트리밍 (109일)", "MENA 차트 최다 1위 (3곡)", "과거 보유: K-POP 솔로 최단 10억 (409일)"],
    date: "2023.03~12", stamp: { top: "기네스", mid: "5 RECORDS", bot: "GUINNESS RECORDS", color: "gold" }, link: "records.html#record-guinness" },
  { type: "disc", auto: "cert", title: "나라별 음반·음원 인증", items: [], date: "2021~24", link: "records.html#cert" },
  { type: "disc", title: "GOLDEN 미국 플래티넘", items: ["K-POP 솔로 앨범 최초", "100만 유닛"], date: "2024.12", link: "records.html#cert",
    stamp: { top: "RIAA 인증", mid: "PLATINUM", bot: "GOLDEN · ALBUM", color: "green" } },
{ type: "chart", title: "IFPI 글로벌 차트 3건", sub: "한국 가수 유일 싱글 톱10",
    items: ["글로벌 싱글 차트 10위 (Seven)", "글로벌 앨범 차트 14위 (GOLDEN)", "글로벌 앨범 세일즈 7위 (GOLDEN)"],
    date: "2023", stamp: { top: "IFPI", mid: "3 CHARTS", bot: "IFPI GLOBAL", color: "gold" }, link: "records.html#chart-ifpi" },
  { type: "chart", title: "Billboard Hot 100 차트인 7곡",
    items: ["Seven 1위", "3D 5위", "Standing Next to You 5위", "Left and Right 22위", "TOO MUCH 44위", "Stay Alive 95위", "Never Let Go 97위"],
    date: "2022~24", chart: "BILLBOARD HOT 100",
    stamp: { top: "빌보드 차트인", mid: "7 SONGS", color: "gold" }, link: "records.html#chart-billboard" },
  { type: "magazine", title: "롤링스톤 선정", items: ["가장 위대한 가수 200인"], date: "2023.01", mag: "ROLLING STONE", rank: "200 GREATEST SINGERS OF ALL TIME", stamp: { mid: "200 SINGERS" }, link: "records.html#pick" },
  { type: "magazine", home: false, title: "할리우드 리포터 선정", items: ["음악계 플래티넘 플레이어 25인"], date: "2023.09", mag: "THE HOLLYWOOD REPORTER", rank: "25 PLATINUM PLAYERS IN MUSIC", stamp: { mid: "25 PLAYERS" }, link: "records.html#pick" },
  { type: "magazine", home: false, title: "한국갤럽 올해를 빛낸 가수와 가요", items: ["올해를 빛낸 가수|8위", "올해의 가요 · Seven|2위", "30대 이하 부문"], date: "2023.12", mag: "GALLUP KOREA", rank: "SINGER OF THE YEAR", stamp: { mid: "TOP 10" }, link: "records.html#pick" },
  { type: "magazine", home: false, title: "뉴스1 올해 최고의 가수", items: ["가요 관계자 32인 설문|공동 1위"], date: "2023.12", mag: "NEWS1", rank: "SINGER OF THE YEAR", stamp: { mid: "1위" }, link: "records.html#pick" },
  { type: "magazine", home: false, title: "골드하우스 A100", items: ["가장 영향력 있는 아시아인 100인"], date: "2024.05", mag: "GOLD HOUSE", rank: "A100", stamp: { mid: "A100" }, link: "records.html#pick" },
  { type: "magazine", home: false, title: "해외 한류 실태조사", sub: "문화체육관광부 · 한국국제문화교류진흥원", items: ["2024 최선호 한국 가수|4위", "2025 최선호 한국 가수|6위", "2026 최선호 한국 가수|5위", "2026 가장 영향력 있는 한류스타|공동 3위"], date: "2024~26", mag: "KOREAN WAVE SURVEY", rank: "3 YEARS IN A ROW", stamp: { mid: "3 YEARS" }, link: "records.html#pick" },
  { type: "magazine", home: false, title: "대한민국 국가이미지 조사", sub: "문화체육관광부 · 2025년도", items: ["한국 이미지에 긍정적 영향을 준 한국인|6위"], date: "2026.01", mag: "NATIONAL IMAGE SURVEY", rank: "KOREA'S IMAGE", stamp: { mid: "6위" }, link: "records.html#pick" },
  { type: "trophy", title: "2025 BMI Pop Awards", items: ["Most Performed Songs of the Year"], org: "BMI Pop Awards", date: "2025.05.16" },
  { type: "trophy", title: "2025 Clio Awards", items: ["Bronze Award: Film Craft: Direction"], org: "Clio Awards", date: "2025.01.06" },
  { type: "trophy", area: "kr", title: "2024 아시아 아티스트 어워즈", items: ["베스트 K팝 레코드"], org: "아시아 아티스트 어워즈", date: "2024.12.27" },
  { type: "trophy", title: "2024 빌보드 뮤직 어워드", items: ["Top Global K-Pop Song", "Top K-Pop Album"], org: "빌보드 뮤직 어워드", date: "2024.12.13" },
  { type: "trophy", area: "kr", title: "2024 멜론 뮤직 어워드", items: ["TOP10", "베스트 솔로 남자", "밀리언스 TOP10"], org: "멜론 뮤직 어워드", date: "2024.11.30" },
  { type: "trophy", area: "kr", title: "2024 MAMA AWARDS", items: ["남자 가수상", "베스트 댄스 퍼포먼스 남자 솔로", "FANS' CHOICE MALE TOP 10"], org: "MAMA AWARDS", date: "2024.11.23" },
  { type: "trophy", title: "2024 SEC 어워즈", items: ["올해의 국제 남성 아티스트", "올해의 국제 노래", "올해의 국제 업적"], org: "SEC 어워즈", date: "2024.07.19" },
  { type: "trophy", title: "2024 BMI Pop Awards", items: ["Most Performed Songs of the Year"], org: "BMI Pop Awards", date: "2024.06.06" },
  { type: "trophy", title: "2024 NYF TV & Film Awards", items: ["Cinematography - SILVER", "Sound Design - SILVER", "Camerawork - BRONZE"], org: "NYF TV & Film Awards", date: "2024.04.19" },
  { type: "trophy", area: "kr", title: "2024 아시아 스타 엔터테이너 어워즈", items: ["Song of the Year|대상"], org: "아시아 스타 엔터테이너 어워즈", date: "2024.04.10" },
  { type: "trophy", title: "2024 iHeartRadio Music Awards", items: ["Best Music Video", "K-Pop Artist of the Year"], org: "iHeartRadio Music Awards", date: "2024.04.01" },
  { type: "trophy", title: "2024 Global Awards", items: ["BEST FANS"], org: "Global Awards", date: "2024.03.22" },
  { type: "trophy", title: "2024 일본 골드 디스크 대상", items: ["Song of the Year by Download (Asia)"], org: "일본 골드 디스크 대상", date: "2024.03.12" },
  { type: "trophy", title: "2024 People's Choice Awards", items: ["The Male Artist"], org: "People's Choice Awards", date: "2024.02.18",  stamp: { mid: "ASIAN FIRST" } },
  { type: "trophy", area: "kr", title: "2024 한터뮤직어워즈", items: ["올해의 아티스트 본상"], org: "한터뮤직어워즈", date: "2024.02.18" },
  { type: "trophy", title: "2024 Clio Awards", items: ["Film & Video Shortlist"], org: "Clio Awards", date: "2024.01.31" },
  { type: "trophy", area: "kr", title: "2024 써클차트 뮤직 어워즈", items: ["올해의 가수상 글로벌 스트리밍", "올해의 가수상 써클지수", "올해의 가수상 앨범"], org: "써클차트 뮤직 어워즈", date: "2024.01.10" },
  { type: "trophy", area: "kr", title: "2024 골든디스크어워즈", items: ["음반 본상", "디지털 음원 본상"], org: "골든디스크어워즈", date: "2024.01.06" },
  { type: "trophy", area: "kr", title: "2024 서울가요대상", items: ["본상"], org: "서울가요대상", date: "2024.01.02" },
  { type: "trophy", area: "kr", title: "2023 멜론 뮤직 어워드", items: ["TOP10", "밀리언스 TOP10", "베스트 솔로 남자", "핫트렌드상"], org: "멜론 뮤직 어워드", date: "2023.12.02" },
  { type: "trophy", area: "kr", title: "2023 MAMA AWARDS", items: ["베스트 댄스 퍼포먼스 남자 솔로", "베스트 컬래버레이션"], org: "MAMA AWARDS", date: "2023.11.29" },
  { type: "trophy", title: "2023 빌보드 뮤직 어워드", items: ["Top Global K-Pop Song"], org: "빌보드 뮤직 어워드", date: "2023.11.20" },
  { type: "trophy", title: "2023 MTV Europe Music Awards", items: ["Best Song|대상", "Best K-Pop"], org: "MTV Europe Music Awards", date: "2023.11.06" },
  { type: "trophy", title: "2023 TikTok Awards TH", items: ["International Song of the Year"], org: "TikTok Awards TH", date: "2023.10.29" },
  { type: "trophy", title: "2023 MTV Video Music Awards", items: ["Song of Summer"], org: "MTV Video Music Awards", date: "2023.09.12" },
  { type: "trophy", title: "2023 SEC 어워즈", items: ["올해의 국제 남성 아티스트", "올해의 국제 노래"], org: "SEC 어워즈", date: "2023.06.28" },
  { type: "trophy", title: "2023 BMI Pop Awards", items: ["Most Performed Songs of the Year"], org: "BMI Pop Awards", date: "2023.05.09" },
  { type: "trophy", title: "2023 일본 골드 디스크 대상", items: ["Song of the Year by Streaming"], org: "일본 골드 디스크 대상", date: "2023.03.10" },
  { type: "trophy", title: "2022 People's Choice Awards", items: ["The Collaboration Song"], org: "People's Choice Awards", date: "2022.12.07" },
  { type: "trophy", title: "2019 MTV Millennial Awards", items: ["Instagrammer Global"], org: "MTV Millennial Awards", date: "2019.06.23" }
];
