/* records-list-data.js : 수상·기록 페이지(records.html)의 분류와 기록 목록 (여기만 고치면 돼요)

   [분류 RECCATS] ["영문 주소", "표시 이름", "목록에 보일 설명", 안쪽 분류(선택)]
     안쪽 분류가 있으면 그 분류 페이지 안에서 한 번 더 나눠 보여줘요. 예) 차트 안의 빌보드 / 스포티파이 / 멜론
     영문 주소는 영문 소문자·숫자만 써요 (링크 주소로 쓰여요).

   [기록 RECLIST] cat 분류 / sub 안쪽 분류(선택) / value 큰 글자 / title 이름 / note 설명 / date 날짜 / status 작은 표시(선택) / src 출처 주소(선택)

   ※ 수상(award) · 선정(pick) 은 awards-data.js 의 목록(type: trophy / magazine)을 자동으로 가져와요.
   ※ 인증(cert) 은 cert-data.js 의 나라별 목록을 자동으로 가져와요.
      그래서 여기에는 적지 않아도 돼요. (수상을 추가하려면 awards-data.js 에 한 줄 추가. 국내 시상식이면 area: "kr" 도 적기)
   ※ 멜론(chart 의 melon)은 records-data.js 의 표가 자동으로 보여요.
   ※ 기록 › 스포티파이(Billions Club)는 data/streams.json 에서 10억 회를 넘긴 곡을 자동으로 보여줘요.
   따옴표와 줄 끝 쉼표를 지우면 고장 나요. */
var RECCATS = [
  ["chart",  "차트", "멜론 · 빌보드 · IFPI · 스포티파이", [["melon", "멜론"], ["billboard", "빌보드"], ["ifpi", "IFPI"], ["spotify", "스포티파이"]]],
  ["record", "세계 기록", "기네스 세계 기록 · Billions Club", [["guinness", "기네스 세계 기록"], ["spotify", "Billions Club"]]],
  ["cert",   "인증", "나라별 음반 · 음원 인증"],
  ["award",  "수상", "음악방송 · 국내 · 해외 시상식", [["music", "음악방송"], ["kr", "국내 시상식"], ["global", "해외 시상식"]]],
  ["pick",   "선정", "매거진 · 기관 선정"]
];
var RECLIST = [
  { cat: "chart", sub: "billboard", value: "1위", title: "Billboard Hot 100 · Seven (feat. Latto)", note: "15주 차트인 · 커리어 하이 · 솔로 데뷔", date: "2023" },
  { cat: "chart", sub: "billboard", value: "5위", title: "Billboard Hot 100 · 3D (feat. Jack Harlow)", note: "9주 차트인", date: "2023" },
  { cat: "chart", sub: "billboard", value: "5위", title: "Billboard Hot 100 · Standing Next to You", note: "19주 차트인", date: "2023" },
  { cat: "chart", sub: "billboard", value: "22위", title: "Billboard Hot 100 · Left and Right", note: "17주 차트인 · feat. Jung Kook of BTS", date: "2022" },
  { cat: "chart", sub: "billboard", value: "44위", title: "Billboard Hot 100 · TOO MUCH", note: "6주 차트인 · The Kid LAROI, 정국, Central Cee", date: "2023" },
  { cat: "chart", sub: "billboard", value: "95위", title: "Billboard Hot 100 · Stay Alive", note: "1주 차트인 · Prod. SUGA", date: "2022" },
  { cat: "chart", sub: "billboard", value: "97위", title: "Billboard Hot 100 · Never Let Go", note: "1주 차트인", date: "2024" },
  { cat: "chart", sub: "billboard", value: "2위", title: "Billboard 200 · GOLDEN", note: "25주 차트인 · 커리어 하이", date: "2023" },
  { cat: "chart", sub: "ifpi", value: "10위", title: "IFPI 글로벌 싱글 차트", note: "Seven · 한국 가수 유일 싱글 톱10", date: "2023" },
  { cat: "chart", sub: "ifpi", value: "14위", title: "IFPI 글로벌 앨범 차트", note: "GOLDEN", date: "2023" },
  { cat: "chart", sub: "ifpi", value: "7위", title: "IFPI 글로벌 앨범 세일즈", note: "GOLDEN", date: "2023" },
  /* 스포티파이 차트 최고 순위: 이 모양으로 한 줄씩 적어요 (차트 › 스포티파이 탭에 보여요)
  { cat: "chart", sub: "spotify", value: "1위", title: "Spotify 글로벌 · 곡 이름", note: "최고 순위", date: "2023.07" }, */
  { cat: "record", sub: "guinness", value: "8,974만", title: "남성 주간 최다 스트리밍", note: "Seven · 8,974만 8,171회 재생", date: "2023" },
  { cat: "record", sub: "guinness", value: "8일", title: "남성 최단 1억 스트리밍", note: "Seven", date: "2023" },
  { cat: "record", sub: "guinness", value: "109일", title: "남성 최단 10억 스트리밍", note: "Seven", date: "2023" },
  { cat: "record", sub: "guinness", value: "3곡", title: "MENA 차트 최다 1위", date: "2023" },
  { cat: "record", sub: "guinness", value: "409일", title: "K-POP 솔로 최단 10억 스트리밍", status: "과거 보유", date: "2023" },
  // 수상 › 음악방송 1위 (최신순. 한 줄 = 1위 한 번. items 의 두 번째 글자는 강조 표시가 붙어요)
  { cat: "award", sub: "music", lead: "2023.11.16", title: "엠카운트다운", note: "Mnet · Standing Next to You", items: [["2주 연속"]] },
  { cat: "award", sub: "music", lead: "2023.11.10", title: "뮤직뱅크", note: "KBS 2TV · Seven", items: [["뮤직뱅크 첫 1위"]] },
  { cat: "award", sub: "music", lead: "2023.11.09", title: "엠카운트다운", note: "Mnet · Standing Next to You" },
  { cat: "award", sub: "music", lead: "2023.10.19", title: "엠카운트다운", note: "Mnet · 3D", items: [["3주 연속", "트리플 크라운"]] },
  { cat: "award", sub: "music", lead: "2023.10.12", title: "엠카운트다운", note: "Mnet · 3D", items: [["2주 연속"]] },
  { cat: "award", sub: "music", lead: "2023.10.05", title: "엠카운트다운", note: "Mnet · 3D" },
  { cat: "award", sub: "music", lead: "2023.09.09", title: "쇼! 음악중심", note: "MBC · Seven", items: [["4주 연속"]] },
  { cat: "award", sub: "music", lead: "2023.09.02", title: "쇼! 음악중심", note: "MBC · Seven", items: [["3주 연속", "트리플 크라운"]] },
  { cat: "award", sub: "music", lead: "2023.08.26", title: "쇼! 음악중심", note: "MBC · Seven", items: [["2주 연속"]] },
  { cat: "award", sub: "music", lead: "2023.08.13", title: "인기가요", note: "SBS · Seven", items: [["3주 연속", "트리플 크라운"]] },
  { cat: "award", sub: "music", lead: "2023.08.09", title: "쇼챔피언", note: "MBC M · Seven", items: [["2주 연속"]] },
  { cat: "award", sub: "music", lead: "2023.08.06", title: "인기가요", note: "SBS · Seven", items: [["2주 연속"]] },
  { cat: "award", sub: "music", lead: "2023.08.05", title: "쇼! 음악중심", note: "MBC · Seven", items: [["음악중심 첫 1위"]] },
  { cat: "award", sub: "music", lead: "2023.08.03", title: "엠카운트다운", note: "Mnet · Seven", items: [["3주 연속", "트리플 크라운"]] },
  { cat: "award", sub: "music", lead: "2023.08.02", title: "쇼챔피언", note: "MBC M · Seven" },
  { cat: "award", sub: "music", lead: "2023.07.30", title: "인기가요", note: "SBS · Seven", items: [["인기가요 첫 1위"]] },
  { cat: "award", sub: "music", lead: "2023.07.27", title: "엠카운트다운", note: "Mnet · Seven", items: [["2주 연속"]] },
  { cat: "award", sub: "music", lead: "2023.07.20", title: "엠카운트다운", note: "Mnet · Seven", items: [["솔로 첫 1위"]] }
];
