/* albums-data.js : 앨범 · 참여곡 목록 (여기만 고치면 돼요)
   홈 앨범 줄(발매만)과 앨범 페이지(전체 · 발매 · 참여곡)가 같이 써요. 순서는 상관없어요. 날짜가 최신인 것부터 저절로 정렬돼요.

   kind    "release" 발매 (정국 이름으로 나온 앨범·싱글) | "feature" 참여곡 (다른 가수 곡에 함께한 것)
   title   제목
   type    종류 (예: "정규 1집", "싱글", "OST") — 발매만
   date    정식 발매일 "2023.07.14" (모르면 "2022.02" 처럼 월까지만)
   first   처음 공개일 (선택) — 무료 공개 뒤 정식 음원이 나온 곡(후발매). 있으면 카드에 "후발매", 팝업에 "처음 공개"가 따로 보여요.
           정렬과 카드 날짜는 date(정식 발매일) 기준이에요
   artist  함께한 가수 (참여곡) 또는 아티스트 표기
   album   실린 앨범 (참여곡, 선택)
   image   표지 사진 (네모 케이스)   disc  CD 면 사진 (선택, 없으면 표지를 써요)
           사진 파일이 아직 없으면 파란 그라데이션으로 보여요. image 폴더에 넣고 이름만 맞추면 돼요.
   tracks  수록곡. "곡 제목" 만 써도 되고 { t: "곡 제목", tag: "TITLE" } 처럼 표시를 붙일 수 있어요.
   따옴표와 줄 끝 쉼표를 지우면 고장 나요. */
var ALBUMS = [
  // ===== 발매 =====
  { kind: "release", title: "Never Let Go", type: "싱글", date: "2024.06.07",
    image: "image/neverletgo.jpg", tracks: ["Never Let Go"] },
  { kind: "release", title: "GOLDEN", type: "정규 1집", date: "2023.11.03",
    image: "image/golden.jpg", disc: "image/golden_disc.jpg",
    tracks: [
      { t: "3D (feat. Jack Harlow)", tag: "선공개" },
      "Closer to You (feat. Major Lazer)",
      { t: "Seven (feat. Latto)", tag: "선공개" },
      { t: "Standing Next to You", tag: "TITLE" },
      "Yes or No",
      "Please Don't Change (feat. DJ Snake)",
      "Hate You",
      "Somebody",
      "Too Sad to Dance",
      "Shot Glass of Tears",
      "Seven (feat. Latto) (Explicit Ver.)"
    ] },
  { kind: "release", title: "3D", type: "싱글", date: "2023.09.29",
    image: "image/3d.jpg", disc: "image/3d_disc.jpg", tracks: ["3D (feat. Jack Harlow)"] },
  { kind: "release", title: "Seven", type: "싱글", date: "2023.07.14",
    image: "image/SEVEN.jpg", disc: "image/SEVEN_disc.jpg", tracks: ["Seven (feat. Latto)"] },
  { kind: "release", title: "Dreamers", type: "싱글", date: "2022.11.20",
    image: "image/dreamers.jpg", tracks: ["Dreamers"], note: "FIFA 월드컵 카타르 2022 공식 사운드트랙" },
  { kind: "release", title: "My You", type: "싱글", date: "2023.07.03", first: "2022.06.13",
    image: "image/myyou.jpg", disc: "image/myyou_disc.jpg", tracks: ["My You"] },
  { kind: "release", title: "Stay Alive", type: "OST", date: "2022.02.11",
    image: "image/stayalive.jpg", tracks: ["Stay Alive (Prod. SUGA)"], note: "웹툰 7FATES: CHAKHO 사운드트랙" },
  { kind: "release", title: "Still With You", type: "싱글", date: "2023.07.03", first: "2020.06.04",
    image: "image/stillwithyou.jpg", disc: "image/stillwithyou_disc.jpg", tracks: ["Still With You"] },

  // ===== 참여곡 =====
  { kind: "feature", title: "Love is Blind", artist: "코드쿤스트", date: "2026.12.03",
    image: "", tracks: ["Love is Blind (Feat. 정국)"] },
  { kind: "feature", title: "I Wonder...", artist: "j-hope", album: "HOPE ON THE STREET VOL.1", date: "2024.03.29",
    image: "image/iwonder.jpg", tracks: ["i wonder... (with Jung Kook)"] },
  { kind: "feature", title: "Too Much", artist: "The Kid LAROI · Central Cee", album: "The First Time", date: "2023.10.20",
    image: "image/toomuch.jpg", tracks: ["TOO MUCH (with Jung Kook & Central Cee)"] },
  { kind: "feature", title: "Left and Right", artist: "Charlie Puth", album: "CHARLIE", date: "2022.06.24",
    image: "image/leftandright.jpg", tracks: ["Left and Right (feat. Jung Kook)"] }
];
