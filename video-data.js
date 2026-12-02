/* video-data.js : 뮤직비디오 목록 (여기만 고치면 돼요)
   id     유튜브 주소 watch?v= 뒤의 글자 (예: https://www.youtube.com/watch?v=QU9c0053UAU → QU9c0053UAU)
   title  카드에 보일 이름
   date   공개일
   goal   (선택) 직접 정하는 목표 조회수. 없으면 다음 1억 단위로 자동 계산해요
   ※ 조회수는 유튜브에서 받아와요. 연결이 안 되면 "조회수를 불러오지 못했어요" 라고 보여요.
   ※ id 가 비어 있으면 그 카드는 화면에 안 나와요. 따옴표와 줄 끝 쉼표를 지우면 고장 나요. */

// 유튜브 API 키. 키는 "허용 웹사이트" 제한을 꼭 걸어 주세요.
var YT_API_KEY = "AIzaSyCV66dpgMaf9AGQElfOFV56bqdfQnzTb-U";

var VIDEOS = [
  { id: "QU9c0053UAU", title: "Seven (feat. Latto)", date: "2023.07.14" },
  { id: "IwzkfMmNMpM", title: "Dreamers", date: "2022.11.22" },
  { id: "UNo0TG9LwwI", title: "Standing Next to You", date: "2023.11.03" },
  { id: "mHNCM-YALSA", title: "3D (feat. Jack Harlow)", date: "2023.09.29" },
  { id: "a7GITgqwDVg", title: "Left and Right (feat. Jung Kook of BTS)", date: "2022.06.24" },
  { id: "6q0JnftlH-I", title: "Standing Next to You (Choreography ver.)", date: "2023.11.08" },
  { id: "tAcKfnf0zv4", title: "'Hate You' Official Visualizer", date: "2023.12.09" },
  { id: "83Lv790h79k", title: "TOO MUCH (with The Kid LAROI, Central Cee)", date: "2023.10.20" },
  { id: "J_n4Ysi5iUM", title: "Never Let Go (Lyric Video)", date: "2024.06.12" },
  { id: "_yTP_L8fC-k", title: "My You", date: "2022.06.13" }
];
