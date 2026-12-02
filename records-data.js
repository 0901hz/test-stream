/* records-data.js : 멜론 차트 기록 (여기만 고치면 돼요)
   kind   종류: "single" 싱글 | "album" 정규 | "ost" OST | "feature" 참여곡 (표 위 탭으로 나뉘어요)
   title  곡 제목
   sub    참여 아티스트 · 구분 (예: "정국 · 싱글")
   date   정식 발매일
   late   먼저 무료 공개했다가 나중에 정식 음원이 나온 곡이면 true → 곡 이름 옆에 "후발매" 표시
   hot    TOP100 최고 순위   day  일간 최고   week  주간 최고   month  월간 최고
   users  진입 이용자수 (숫자)
   표 위 "일간 진입"은 일간 최고 순위가 100위 안인 곡 수예요.
   표는 TOP100 최고 순위가 높은 순서로 저절로 정렬돼요 (같으면 일간 순). 여기 적는 순서는 상관없어요.
   순위나 이용자수가 없으면 null 로 두면 "-" 로 보여요. 따옴표를 지우거나 줄 끝 쉼표를 빼면 고장 나요. */
var RECORDS = {
  title: "멜론 차트 기록",
  sub: "곡별 최고 순위와 진입 이용자수예요.",
  asof: "2026. 11. 26. 기준",
  charted: [
    { kind: "single",  title: "Seven (feat. Latto)", sub: "정국 · 싱글", date: "2023.07.14", hot: 1,  day: 1,  week: 1,    month: 2,    users: 31144 },
    { kind: "single",  title: "Dreamers",            sub: "정국 · 싱글", date: "2022.11.20", hot: 5,  day: 9,  week: 10,   month: 12,   users: 13779 },
    { kind: "album",   title: "Standing Next to You", sub: "정국 · 정규 1집", date: "2023.11.03", hot: 4,  day: 15, week: 15,   month: 22,   users: 21508 },
    { kind: "single",  title: "Still With You",      sub: "정국 · 싱글", date: "2023.07.03", late: true, hot: 13, day: 18, week: 19,   month: 24,   users: null },
    { kind: "single",  title: "3D",                  sub: "정국 · 싱글", date: "2023.09.29", hot: 6,  day: 19, week: 26,   month: 45,   users: 20929 },
    { kind: "feature", title: "Left and Right",      sub: "Charlie Puth · 참여곡", date: "2022.06.24", hot: 9,  day: 21, week: 22,   month: 28,   users: 31993 },
    { kind: "ost",     title: "Stay Alive",          sub: "정국 · OST", date: "2022.02.11", hot: 24, day: 53, week: 94,   month: null, users: 18980 },
    { kind: "single",  title: "Never Let Go",        sub: "정국 · 싱글", date: "2024.06.07", hot: 21, day: 56, week: null, month: null, users: 16067 },
    { kind: "album",   title: "Yes or No",           sub: "정국 · 정규 1집", date: "2023.11.03", hot: 23, day: 72, week: 79,   month: 88,   users: 16066 },
    { kind: "album",   title: "Closer to You",       sub: "정국 · 정규 1집", date: "2023.11.03", hot: 21, day: 80, week: null, month: null, users: 16637 },
    { kind: "album",   title: "Hate You",            sub: "정국 · 정규 1집", date: "2023.11.03", hot: 26, day: 83, week: 91,   month: 97,   users: 15323 },
    { kind: "album",   title: "Please Don't Change", sub: "정국 · 정규 1집", date: "2023.11.03", hot: 29, day: 87, week: null, month: null, users: 14739 },
    { kind: "album",   title: "Too Sad to Dance",    sub: "정국 · 정규 1집", date: "2023.11.03", hot: 32, day: 92, week: null, month: null, users: 14065 },
    { kind: "album",   title: "Somebody",            sub: "정국 · 정규 1집", date: "2023.11.03", hot: 36, day: 95, week: null, month: null, users: 13890 },
    { kind: "album",   title: "Shot Glass of Tears", sub: "정국 · 정규 1집", date: "2023.11.03", hot: 39, day: 101, week: null, month: null, users: 12806 },
    { kind: "feature", title: "TOO MUCH",            sub: "The Kid LAROI · 참여곡", date: "2023.10.20", hot: 51, day: 109, week: null, month: null, users: null },
    { kind: "single",  title: "My You",              sub: "정국 · 싱글", date: "2023.07.03", late: true, hot: null, day: 218, week: null, month: null, users: null },
    { kind: "feature", title: "i wonder...",         sub: "j-hope · 참여곡", date: "2024.03.29", hot: null, day: 249, week: null, month: null, users: null }
  ]
};
