/* cert-data.js : 수상·기록 › 인증 탭의 나라별 음반·음원 인증 (여기만 고치면 돼요)

   곡 하나 · 나라 하나에 한 줄만 적어요. 등급이 오르면 그 줄의 grade 만 바꿔 주세요.

   [나라 CERT_ORGS] ["영문 주소", "나라 글자 상자", "나라 이름", "인증 기관"]
     목록 순서는 상관없어요. 화면에서는 건수가 많은 나라부터 보여요.

   [인증 CERTS] 한 줄 = 인증 하나
     org    나라 (위 CERT_ORGS 의 영문 주소)
     grade  등급: "dia" 다이아몬드 | "m2" 더블 밀리언 | "x4" 4× 플래티넘 | "x2" 더블 플래티넘
                  | "pt" 플래티넘 | "gd" 골드 | "sv" 실버
     title  곡 · 앨범 이름
     album  앨범이면 true (이름 옆에 "앨범" 표시)
     note   설명 (선택)
     date   날짜 "2024.05" (모르면 "" 로 비워 두면 돼요)
     elig   판매량은 넘었지만 정식 인증 전이면 true → "자격 획득" 표시
   따옴표와 줄 끝 쉼표를 지우면 고장 나요. */
var CERT_ORGS = [
  ["us", "US", "미국", "RIAA"],
  ["ca", "CA", "캐나다", "Music Canada"],
  ["jp", "JP", "일본", "RIAJ"],
  ["uk", "UK", "영국", "BPI"],
  ["fr", "FR", "프랑스", "SNEP"],
  ["nz", "NZ", "뉴질랜드", "Recorded Music NZ"],
  ["kr", "KR", "한국", "KMCA (써클차트)"],
  ["it", "IT", "이탈리아", "FIMI"],
  ["es", "ES", "스페인", "PROMUSICAE"],
  ["au", "AU", "호주", "ARIA"]
];

var CERTS = [
  // 미국 RIAA
  { org: "us", grade: "x2", title: "Seven", date: "2024.05", elig: true },
  { org: "us", grade: "pt", title: "GOLDEN", album: true, date: "2024.12", elig: true },
  { org: "us", grade: "pt", title: "3D", date: "2024.06", elig: true },
  { org: "us", grade: "pt", title: "Standing Next to You", date: "2024.03", elig: true },
  { org: "us", grade: "pt", title: "Euphoria", date: "2023.04", elig: true },
  { org: "us", grade: "pt", title: "Left and Right", date: "2023.02", elig: true },
  { org: "us", grade: "gd", title: "Dreamers", date: "2024.07", elig: true },
  { org: "us", grade: "gd", title: "시차", date: "2023.06", elig: true },

  // 캐나다 Music Canada
  { org: "ca", grade: "x4", title: "Seven", date: "2026.01" },
  { org: "ca", grade: "x2", title: "3D", date: "2026.01" },
  { org: "ca", grade: "x2", title: "Standing Next to You", date: "2026.01" },
  { org: "ca", grade: "pt", title: "GOLDEN", album: true, date: "2026.01" },
  { org: "ca", grade: "pt", title: "Left and Right", date: "2022.11" },
  { org: "ca", grade: "gd", title: "Yes or No", date: "2026.01" },
  { org: "ca", grade: "gd", title: "Still With You", date: "2026.01" },
  { org: "ca", grade: "gd", title: "TOO MUCH", date: "" },

  // 일본 RIAJ
  { org: "jp", grade: "pt", title: "Seven (Clean Ver.)", date: "2024.02" },
  { org: "jp", grade: "pt", title: "Euphoria", date: "2024.02" },
  { org: "jp", grade: "pt", title: "GOLDEN", album: true, date: "2023.12" },
  { org: "jp", grade: "gd", title: "Seven (Explicit Ver.)", date: "2023.12" },
  { org: "jp", grade: "gd", title: "Left and Right", date: "2023.11" },
  { org: "jp", grade: "gd", title: "3D", date: "" },
  { org: "jp", grade: "gd", title: "Standing Next to You", date: "" },

  // 영국 BPI
  { org: "uk", grade: "pt", title: "Seven", date: "2026.10" },
  { org: "uk", grade: "gd", title: "GOLDEN", album: true, date: "2026.05" },
  { org: "uk", grade: "sv", title: "3D", date: "2025.01" },
  { org: "uk", grade: "sv", title: "Standing Next to You", date: "2024.09" },
  { org: "uk", grade: "sv", title: "Left and Right", date: "" },

  // 프랑스 SNEP
  { org: "fr", grade: "pt", title: "Seven", date: "2025.10" },
  { org: "fr", grade: "gd", title: "GOLDEN", album: true, date: "2024.07" },
  { org: "fr", grade: "gd", title: "Standing Next to You", date: "2025.04" },
  { org: "fr", grade: "gd", title: "3D", date: "2025.08" },

  // 뉴질랜드 Recorded Music NZ
  { org: "nz", grade: "pt", title: "Seven", date: "2024.12" },
  { org: "nz", grade: "pt", title: "Left and Right", date: "2024.12" },
  { org: "nz", grade: "gd", title: "3D", date: "2024.12" },
  { org: "nz", grade: "gd", title: "Standing Next to You", date: "2024.12" },

  // 한국 KMCA (써클차트)
  { org: "kr", grade: "m2", title: "GOLDEN", album: true, date: "" },
  { org: "kr", grade: "pt", title: "Seven (Clean Ver.)", date: "" },

  // 이탈리아 FIMI
  { org: "it", grade: "gd", title: "GOLDEN", album: true, date: "" },
  { org: "it", grade: "gd", title: "Seven", date: "" },

  // 스페인 PROMUSICAE
  { org: "es", grade: "gd", title: "Left and Right", date: "2024.06" },
  { org: "es", grade: "gd", title: "Seven", date: "2024.01" },

  // 호주 ARIA
  { org: "au", grade: "pt", title: "Left and Right", date: "2023.11" }
];
