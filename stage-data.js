/* stage-data.js : 무대 · 공연 목록 (여기만 고치면 돼요)
   무대 페이지(stages.html)와 홈 "공연" 티켓 줄이 같이 써요. 순서는 상관없어요. 날짜순으로 저절로 정렬돼요.

   date    날짜 "2023.11.16" (한국 날짜)
   title   무대 이름
   cat     분류: "show" 음악방송 | "tv" 해외 방송 | "concert" 공연
   venue   장소 (홈 티켓에 보여요)
   note    한 줄 설명 (선택. 예: "헤드라이너")
   videos  유튜브 영상 주소의 v= 뒤 글자들. 여러 개면 쉼표로. 영상이 없으면 [] 로 비워 두세요
   novideo 영상이 없는 이유 (선택. 예: "영상 비공개"). 안 적으면 아무것도 안 나와요
   poster  홈 티켓에 들어갈 사진 (선택)
   따옴표와 줄 끝 쉼표를 지우면 고장 나요. */
var STAGES = [
  { date: "2022.11.20", title: "FIFA 월드컵 카타르 2022 개막식", cat: "concert", venue: "Qatar", note: "헤드라이너", videos: ["jEdfjuG0Fx4"], poster: "image/tour/sample1.jpg" },
  { date: "2023.07.14", title: "GMA SUMMER CONCERT", cat: "tv", venue: "NEW YORK", videos: [], novideo: "영상 비공개", poster: "image/tour/sample2.jpg" },
  { date: "2023.07.20", title: "BBC LIVE LOUNGE", cat: "tv", venue: "LONDON", videos: ["sOvbUR2jYuY", "77eKggnzHUU"], poster: "image/tour/sample3.jpg" },
  { date: "2023.07.22", title: "BBC The ONE Show", cat: "tv", venue: "LONDON", videos: ["nCuU8tWAEII"], poster: "image/tour/sample4.jpg" },
  { date: "2023.07.30", title: "SBS 인기가요", cat: "show", venue: "SBS", videos: ["Wgj9t0k94yQ", "x6bsjkGju6c"], poster: "image/tour/sample5.jpg" },
  { date: "2023.09.23", title: "Global Citizen Festival", cat: "concert", venue: "NEW YORK", note: "헤드라이너", videos: ["L-5TLrZvt_o", "7dDShzlliKk"], poster: "image/tour/sample6.jpg" },
  { date: "2023.10.13", title: "KBS 뮤직뱅크", cat: "show", venue: "KBS", videos: ["xz8wJZb6SNE"], poster: "image/tour/sample7.jpg" },
  { date: "2023.11.04", title: "iHeartRadio LIVE", cat: "tv", venue: "LA", videos: ["LAnm7QH1J7w", "6gefJSC0-p0", "5koQ2v3HusI"], poster: "image/tour/sample8.jpg" },
  { date: "2023.11.07", title: "The Tonight Show Starring Jimmy Fallon", cat: "tv", venue: "NEW YORK", videos: ["6QzMbiPgYOg"] },
  { date: "2023.11.08", title: "NBC TODAY Show", cat: "tv", venue: "NEW YORK", videos: [], poster: "image/tour/sample9.jpg" },
  { date: "2023.11.10", title: "Live at TSX", cat: "concert", venue: "Times Square", videos: ["geHuX7E3NX8"], poster: "image/tour/sample10.jpg" },
  { date: "2023.11.14", title: "Audacy LIVE", cat: "tv", venue: "ONLINE", videos: ["tToKGa3ulg0"], poster: "image/tour/sample11.jpg" },
  { date: "2023.11.16", title: "Mnet 엠카운트다운", cat: "show", venue: "Mnet", videos: ["icnU0EXOJms", "5LAJYKqE6Wg", "cyRYwAPC8DM"], poster: "image/tour/sample12.jpg" },
  { date: "2023.11.20", title: "GOLDEN Live On Stage", cat: "concert", venue: "SEOUL", videos: [], poster: "image/tour/sample6.jpg" },
  { date: "2023.12.04", title: "CDTV 라이브! 라이브!", cat: "show", venue: "TOKYO", videos: [], poster: "image/tour/sample6.jpg" }
];
