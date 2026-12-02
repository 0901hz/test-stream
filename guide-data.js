/* guide-data.js : 서비스별 안내 내용 (여기만 고치면 돼요)
   name  이름
   c     탭 점 색 + 강조 글자색
   sw    ON 스위치 색 (선택, 앱 캡처의 켜짐 색. 없으면 c 와 같아요)
   soon  true 로 적으면 가이드 대신 "준비 중이에요" 안내와 TIP 만 보여요 (내용을 채우면 지우세요)
   steps 단계 카드 직접 지정 (선택, 없으면 기본 4단계)  예) steps: [{ a: "윗줄", hl: "큰 글씨", t: "1. 제목", d: "설명" }]
   layout 화면 모양 (선택). "timeline" = 세로 타임라인(steps 에 t, path, checks), "checklist" = 체크리스트(groups 에 tag, title, items). 없으면 기본 카드.
   items 의 warn  단계 글 아래에 작은 금색 글씨로 붙는 주의 한 줄 (선택)  예) { path: "...", text: "재생바는 건드리지 않기", warn: "건드리면 ..." }
   tip   팁 한 줄
   url   공식 사이트 주소
   shots 단계별 캡처 이미지 파일 이름 (없으면 회색 빈칸)  예) shots: ["m1.png", "m2.png", "m3.png", "m4.png"] */
// 오른쪽 위 "최종 수정" 날짜. 가이드 내용을 고치면 여기 날짜도 같이 바꿔 주세요.
var GUIDE_UPDATED = "2026.11.29";

var SITES = {
  // 서비스 하나 = 중괄호 한 덩어리예요. 글자는 따옴표 안만 바꾸세요. 따옴표와 줄 끝 쉼표를 지우면 고장 나요.
  melon:   { name: "멜론", c: "#1fa24f",
             layout: "checklist",
             groups: [
               { tag: "처음에", title: "처음에, 한 번 설정해 두면 돼요", items: [
                 { path: "앱 하단 바로가기 › 우측 상단 톱니바퀴 › 설정", text: "모두 설정 화면에서 해요" },
                 { path: "설정 › 재생목록 설정", text: "목록 맨 끝 · 중복곡 포함하고 담기 · 재생목록 유지", shot: 0 },
                 { path: "설정 › 곡 음질 설정", text: "AAC 128K 선택", shot: 1 },
                 { path: "설정 › 캐시 관리 및 용량 확인", text: "캐싱 적용 OFF 후 음원 임시 파일 삭제", shot: 2 },
                 { path: "설정 › 고급", text: "오디오 포커스 유지 ON", tag: "안드로이드", note: "동시 스밍할 때 필요해요", shot: 3 } ] },
               { tag: "매번", title: "매번, 스밍을 돌릴 때마다 확인해요", items: [
                 { path: "스밍 화면", text: "좋아요 O·  전체반복 O · 셔플 X", shot: 4 },
                 { path: "스밍 화면", text: "음질 확인", ox: { o: ["AAC+", "AAC 128K", "AAC 320K", "MP3 320K"], x: ["mp3", "FLAC"] } } ] }
             ],
             /* 캡처 칸 번호 (위 items 의 shot 숫자와 같아요): 0 재생목록 설정 / 1 곡 음질 / 2 캐시 / 3 오디오포커스(고급) / 4 스밍 화면(하트·반복·셔플)
                ("설정 들어가기" 줄은 캡처 칸이 없어요). 사진 파일은 image 폴더에 있어요. 없는 사진 자리는 "" 로 비워 뒀어요. */
             shots: ["image/m1.jpg", "image/m4.jpg", "image/m3.jpg", "image/m2.jpg", "image/m5.jpg"],
             /* 다운 가이드 (guide.html#melon-down). 위 스밍 가이드와 같은 방식으로 고쳐요.
                rules   맨 위 안내 (모바일 · PC 공통). 굵게 할 글자는 <b> 로 감싸요
                mobile / pc  기기별 단계 (groups: path · text · note · warn · shot 은 위 스밍 가이드와 똑같아요, shots: 캡처 파일)
                tip     맨 아래 팁 (공통)
                모바일 캡처 칸: 0 곡 선택 · 다운 버튼 / 1 개별곡 구매 / 2 FLAC 구매 / 3 음악서랍 › 다운로드 / 4 저장한 곡 삭제
                PC 캡처 칸:    0 곡 선택 · 다운 / 1 멜론 플레이어 열기 / 2 개별곡 다운로드 탭 / 3 FLAC 다운로드 탭 / 4 다운로드 시작 · 완료 / 5 받은 보관함 삭제 / 6 구매목록
                사진을 image 폴더에 넣은 뒤 "" 자리에 "image/md1.jpg" 처럼 적어 주세요. 비워 두면 캡처 없이 글만 보여요. */
             down: {
               rules: [
                 "다운로드는 <b>아이디당 1회만</b> 반영돼요. 재다운로드는 반영되지 않아요",
                 "<b>개별곡(MP3)</b>과 <b>FLAC</b>은 종류별로 따로, 각각 한 번씩 반영돼요",
                 "<b>개별곡 → FLAC</b> 순서로 받고, 같은 시간대에 몰아서 받지 마세요"
               ],
               mobile: {
                 groups: [
                   { tag: "다운", title: "다운로드, 곡마다 이 순서로 해요", items: [
                     { path: "탐색 > 정국 검색 › 곡 선택", text: "하단 다운 버튼 누르기", note: "모바일 다운로드는 안드로이드만 돼요. iOS는 PC나 갤럭시 공기계를 써요", shot: 0 },
                     { path: "다운로드 › 개별곡 구매", text: "선택 곡 구매 후 결제", warn: "결제 후 다운로드까지 꼭 끝내요", shot: 1 },
                     { path: "다운로드 › FLAC 구매", text: "16bit 음질 우선 선택 후 구매", note: "bit와 상관없이 FLAC은 최초 1회만 반영돼요", shot: 2 } ] },
                   { tag: "삭제", title: "다운로드한 파일은, 끝나면 바로 지워요", items: [
                     { path: "앱 하단 음악서랍 › 다운로드", text: "저장한 콘텐츠 열기", shot: 3 },
                     { path: "저장한 콘텐츠 › 곡 (FLAC도 같은 방법)", text: "편집 › 전체선택 › 삭제", warn: "지우지 않으면 스트리밍이 반영되지 않아요", shot: 4 } ] }
                 ],
                 shots: ["", "", "", "", ""]
               },
               pc: {
                 groups: [
                   { tag: "다운", title: "다운로드, 이 순서로 해요", items: [
                     { path: "멜론 사이트 › 검색창", text: "곡 검색 후 다운 누르기", note: "곡 정보 화면에서 '곡 다운'을 눌러도 돼요", shot: 0 },
                     { path: "멜론 플레이어 열기 창", text: "멜론 플레이어 열기 누르기", shot: 1 },
                     { path: "다운로드 창 › 개별곡 다운로드", text: "선택 곡 구매 후 결제", shot: 2 },
                     { path: "다운로드 창 › FLAC 다운로드", text: "16bit로 선택 후 구매", note: "bit와 상관없이 FLAC은 최초 1회만 반영돼요", shot: 3 },
                     { path: "다운로드 창", text: "다운로드 시작 › 완료 창에서 확인", warn: "결제 후 다운로드까지 꼭 끝내요", shot: 4 } ] },
                   { tag: "삭제", title: "다운로드한 파일은, 끝나면 바로 지워요", items: [
                     { path: "내 PC › 문서 › 멜론 보관함 › 받은 보관함", text: "받은 파일 삭제 후 휴지통 비우기", note: "저장 위치를 바꿨다면 다운로드 창에 보이는 폴더에서 지워요", warn: "지우지 않으면 스트리밍이 반영되지 않아요", shot: 5 } ] },
                   { tag: "확인", title: "제대로 다운로드됐는지 확인해요", items: [
                     { path: "멜론 › 구매목록", text: "곡 탭에서 다운로드 내역 확인", shot: 6 } ] }
                 ],
                 shots: ["", "", "", "", "", "", ""]
               },
               tip: "스트리밍하는 기기와 다른 기기로 다운로드하면 파일을 지우지 않아도 괜찮아요."
             },
             tip: "이용권을 하나만 살 예정이라면 멜론을 추천해요.", url: "https://www.melon.com" },
  genie:   { name: "지니", c: "#3b6fd8", sw: "#1e9bff",
             layout: "checklist",
             groups: [
               { tag: "처음에", title: "처음에, 한 번 설정해 두면 돼요", items: [
                 { path: "홈 › 우측 상단 점 세 개 › 설정", text: "모두 설정 화면에서 해요" },
                 { path: "설정 › 재생/플레이어/다운로드 › 재생목록 설정", text: "목록 맨 아래 · 재생목록 중복 제외 OFF", shot: 1 },
                 { path: "설정 › 재생/플레이어/다운로드 › 재생 음질", text: "AAC 또는 AAC+ 선택", shot: 2 },
                 { path: "설정 › 재생/플레이어/다운로드 › 스트리밍 파일 임시저장", text: "스트리밍 캐시 설정 OFF 후 임시저장 파일 삭제", shot: 3 },
                 { path: "설정 › 재생/플레이어/다운로드", text: "오디오 포커스 유지 ON", tag: "안드로이드", note: "동시 스밍할 때 필요해요", shot: 4 } ] },
               { tag: "매번", title: "매번, 스밍을 돌릴 때마다 확인해요", items: [
                 { path: "재생목록 › 노래 탭에", text: "스밍리스트 담기", warn: "플레이리스트로 돌리면 안 돼요", shot: 5 },
                 { path: "스밍 화면", text: "좋아요 O · 전체반복 O · 셔플 X", shot: 6 },
                 { path: "스밍 화면 › 우측 상단 톱니바퀴", text: "음질 확인", ox: { o: ["AAC 계열"], x: ["MP3", "DCF", "FLAC"] } },
                 { path: "스밍 화면", text: "재생바는 건드리지 않기", warn: "건드리면 해당 곡이 처음부터 재생돼요" } ] }
             ],
             /* 캡처 칸 번호 (위 items 의 shot 숫자와 같아요): 0 (안 씀) / 1 재생목록 설정 / 2 재생 음질 / 3 캐시(임시저장) / 4 오디오 포커스 / 5 노래 탭 담기 / 6 스밍 화면(하트·반복·셔플)
                사진을 image 폴더에 넣은 뒤 "" 자리에 "image/g4.jpg" 처럼 적어 주세요. */
             shots: ["", "image/g1.jpg", "image/g2.jpg", "image/g3.jpg", "image/g4.jpg", "image/g5.jpg", "image/g6.jpg"],
             tip: "이용권을 하나 더 쓸 수 있다면 가장 먼저 살펴볼 만한 곳이에요.", url: "https://www.genie.co.kr" },
   flo:     { name: "플로", c: "#2fa8d9",
             layout: "checklist",
             groups: [
               { tag: "처음에", title: "처음에, 한 번 설정해 두면 돼요", items: [
                 { path: "메인 우측 상단 톱니바퀴", text: "모두 설정 화면에서 해요" },
                 { path: "톱니바퀴 › 재생 설정 › 음악 재생목록 담기 설정", text: "목록의 맨 뒤 · 기존 재생목록에 추가하기 · 재생목록 중복곡 허용 ON", shot: 1 },
                 { path: "톱니바퀴 › 재생 설정 › 음향 및 음질 설정 › 스트리밍 음질", text: "일반음질 · 고음질 아무거나 선택해도 돼요", tag: ["데이터", "Wi-Fi"], shot: 2 },
                 { path: "톱니바퀴 › 앱 설정 › 캐싱으로 데이터 절약하기", text: "캐싱 사용 OFF 후 음원 임시 파일 삭제", shot: 3 },
                 { path: "톱니바퀴 › 앱 설정", text: "오디오 포커스 유지 ON", tag: "안드로이드", note: "동시 스밍할 때 필요해요", shot: 4 } ] },
               { tag: "매번", title: "매번, 스밍을 돌릴 때마다 확인해요", items: [
                 { path: "재생목록 탭", text: "스밍리스트 담기", shot: 5 },
                 { path: "스밍 화면", text: "좋아요 O · 전체반복 O · 셔플 X", warn: "한곡 반복, 구간 반복은 하지 마세요", shot: 6 },
                 { path: "스밍 화면", text: "재생바는 건드리지 않기", warn: "건드리면 해당 곡이 처음부터 재생돼요" } ] }
             ],
             /* 캡처 순서: 0 설정 들어가기 / 1 재생목록 담기 설정 / 2 스트리밍 음질 / 3 캐싱 OFF / 4 오디오 포커스 / 5 재생목록 탭 / 6 스밍 화면(하트·반복·셔플)
                사진을 image 폴더에 넣은 뒤 "" 자리에 "image/f1.jpg" 처럼 적어 주세요. */
             shots: ["", "image/f0.jpg", "", "", "", "", "image/f2.jpg"],
             tip: "집계가 24시간 누적이라, 시간대를 크게 신경 쓰지 않고 꾸준히 들어도 돼요.", url: "https://www.music-flo.com" },
             
             bugs:    { name: "벅스", c: "#e0612e",
             layout: "checklist",
             groups: [
               { tag: "처음에", title: "처음에, 한 번 설정해 두면 돼요", items: [
                 { path: "홈 › 우측 상단 점 세 개 › 설정", text: "모두 설정 화면에서 해요" },
                 { path: "설정 › 재생", text: "곡 추가 위치 맨 위에 · 끊김 없는 재생 OFF · 재생목록 중복 곡 허용 ON", shot: 1 },
                 { path: "설정 › 음질 및 음향 효과 › 스트리밍 음질", text: "AAC 128kbps 선택", tag: ["5G/LTE", "Wi-Fi"], shot: 2 },
                 { path: "설정 › 데이터 요금 절약", text: "스트리밍 재생 시 캐싱 OFF 후 캐싱한 음원 삭제", shot: 3 },
                 { path: "설정 › 벅스 연구소", text: "오디오 포커스 OFF", tag: "안드로이드", shot: 4 } ] },
               { tag: "매번", title: "매번, 스밍을 돌릴 때마다 확인해요", items: [
                 { path: "재생목록에", text: "스밍리스트 담기 · 선택 곡 듣기 OFF · 내 정렬순 선택", shot: 5 },
                 { path: "스밍 화면", text: "좋아요 O · 전체반복 O · 셔플 X", warn: "한곡 반복은 하지 마세요", shot: 7 },
                 { path: "스밍 화면 › 왼쪽 하단 음질 표시", text: "음질 확인", ox: { o: ["AAC 128k", "AAC 320k"], x: ["MP3", "DCF", "FLAC"] }, shot: 6 },
                 { path: "스밍 화면", text: "재생바는 건드리지 않기", warn: "건드리면 해당 곡이 처음부터 재생돼요" } ] }
             ],
             /* 캡처 순서: 0 설정 들어가기 / 1 재생 설정 / 2 스트리밍 음질 / 3 캐싱 OFF / 4 오디오 포커스 / 5 재생목록 담기 / 6 음질 확인 / 7 스밍 화면(하트·반복·셔플)
                사진을 image 폴더에 넣은 뒤 "" 자리에 "image/b1.jpg" 처럼 적어 주세요. */
             shots: ["image/b1.jpg", "image/b3.jpg", "image/b4.jpg", "image/b5.jpg", "image/b6.jpg", "image/b8.jpg", "image/b7.jpg", "image/b9.jpg"],
             tip: "다운총공이 열리면 참여해 주세요.", url: "https://music.bugs.co.kr" },
  vibe:    { name: "바이브", c: "#7c4dcc",
             layout: "checklist",
             groups: [
               { tag: "처음에", title: "처음에, 한 번 설정해 두면 돼요", items: [
                 { path: "하단 보관함 › 우측 상단 톱니바퀴 › 설정", text: "모두 설정 화면에서 해요" },
                 { path: "설정 › 재생 환경 설정 › 재생 목록 설정", text: "누른 곡만 재생 · 재생 목록의 마지막 · 중복곡 허용 ON · 자동 추천 재생 OFF", shot: 1 },
                 { path: "설정 › 재생 환경 설정 › 음원 캐싱", text: "음원 캐싱 사용 OFF", note: "ON으로 재생했다면 임시 저장 음원을 삭제한 뒤 OFF로 바꿔요", shot: 2 },
                 { path: "설정 › VIBE Labs", text: "오디오 포커스 유지 ON", tag: "안드로이드", shot: 3 } ] },
               { tag: "매번", title: "매번, 스밍을 돌릴 때마다 확인해요", items: [
                 { path: "보관함 › 내 노래", text: "스밍리스트 담기 · 자동 추천 재생 OFF 확인", shot: 4 },
                 { path: "스밍 화면", text: "좋아요 O · 전체반복 O · 셔플 X" },
                 { path: "스밍 화면", text: "음질 확인", note: "음질 표시를 터치하면 바꿀 수 있어요", ox: { o: ["AAC"], x: ["MP3", "DCF", "FLAC"] }, shot: 5 },
                 { path: "스밍 화면", text: "재생바는 건드리지 않기", warn: "건드리면 해당 곡이 처음부터 재생돼요" } ] }
             ],
             /* 캡처 순서: 0 설정 들어가기 / 1 재생 목록 설정 / 2 음원 캐싱 / 3 오디오 포커스 / 4 내 노래(자동 추천 재생) / 5 스밍 화면(음질·하트·반복·셔플)
                사진을 image 폴더에 넣은 뒤 "" 자리에 "image/v1.jpg" 처럼 적어 주세요. */
             shots: ["", "", "", "", "", ""],
             tip: "다운총공이 열리면 참여해 주세요.", url: "https://vibe.naver.com" },
  spotify: { name: "스포티파이", c: "#0f9d8a", soon: true,
             tip: "써클차트 집계에 반영돼요. 여유가 있다면 멜론과 함께 써 보세요.", url: "https://open.spotify.com" },
  apple:   { name: "애플뮤직", c: "#d6455d", soon: true,
             tip: "써클차트 집계에 반영돼요. 여유가 있다면 멜론과 함께 써 보세요.", url: "https://music.apple.com" }
};
/* ===== 원클릭 담기 링크 (원클릭 화면, guide.html#oneclick) =====
   링크 주소는 따옴표 "" 안에 붙여 넣어요. 비어 있는 칸("")의 버튼은 화면에 안 보여요.
   멜론은 기기마다 1~4번 칸이 있어요. 이번 리스트가 3개뿐이면 4번 칸을 "" 로 비워 두세요.
   어느 기기의 칸이 모두 비어 있으면 "링크 준비 중" 이라고 보여요.
   dev 는 그 버튼을 어느 기기에서 먼저 골라 줄지예요 (android / ios / pc). 보통 고칠 일 없어요.
   링크 주소를 바꾸면 그 버튼의 ✓ 표시는 자동으로 지워져요. */
var ONECLICK = [
  { name: "멜론", c: "#1fa24f",
    note: "링크가 여러 개면 1번부터 순서대로 모두 담아야 1시간 권장 스밍리스트가 완성돼요.",
    groups: [
      { label: "안드로이드", dev: "android", links: ["", "", ""] },
      { label: "iOS",        dev: "ios",     links: [""] },
      { label: "PC",         dev: "pc",      links: ["", "", ""] }
    ] },
  { name: "지니", c: "#3b6fd8",
    groups: [
      { label: "안드로이드", dev: "android", links: [""] },
      { label: "iOS",        dev: "ios",     links: [""] },
      { label: "PC",         dev: "pc",      links: [""] }
    ] },
  { name: "벅스", c: "#e0612e",
    groups: [
      { label: "앱", dev: "android ios", links: [""] },
      { label: "PC", dev: "pc",          links: [""] }
    ] }
];

/* 멜론 › 뮤직웨이브 가이드 (guide.html#melon-wave)
   url    정국 음원정보팀 뮤직웨이브 채널 주소
   image  하는 법을 한 장에 정리한 그림 ("그림으로 보기" 를 누르면 크게 열려요. 없으면 "" )
   first  처음 한 번만 하는 것 / again  다음부터 들어올 때. 한 줄 = 한 단계, 굵게 할 글자는 <b> 로 감싸요. */
var MUSICWAVE = {
  url: "https://musicwave.melon.com/musicwave.htm?m=XsPv7SJYtpO6a1Qz3ZAy2A&ref=normal",
  image: "image/musicwave.jpg",
  first: [
    "위의 <b>뮤직웨이브 바로가기</b> 버튼으로 들어가서 오른쪽 위 <b>메뉴(⋮)</b> → <b>북마크</b>를 켜요."
  ],
  again: [
    "앱 하단 <b>바로가기</b>를 눌러요.",
    "<b>뮤직웨이브</b>를 눌러요.",
    "<b>최근 들은</b> 메뉴나 오른쪽 위 <b>보관함</b> 아이콘을 눌러요.",
    "북마크 채널에서 <b>정국 음원정보팀</b>을 누르고 재생을 켜요."
  ]
};
