# JAPAN-LOG 스킨 v1.0.0 점검 (2026-12-04)

대상: `skin/skin.html`, `skin/images/script.js`, `skin/style.css`, `skin/index.xml` (브랜치 claude/project-thread-q7gow4)
기준: Notion 01. 티스토리 스킨정책 + 공식 치환자 문서 + Web Interface Guidelines

## 1. 치환될 때 생기는 문제

### 확인된 버그 (테스트로 재현)
- `skin/skin.html:70` — 커버 스토리의 `data-cat="[##_cover_item_category_##]"`가 `<s_cover_item_article_info>` 밖에 있음. 공식 문서상 카테고리 치환자는 그 안에서만 치환됨. 치환이 안 되면 `script.js:73`이 라벨 글자를 이 값으로 덮어써서 커버에 `[##_cover_item_category_##]`가 그대로 보임.
  → 고침: data-cat을 76행 라벨(article_info 안)로 옮기고, script.js가 `[##_`로 시작하는 값은 무시.
- `skin/images/script.js:123` — "약 ○○원" 계산이 엔 앞 숫자가 아니라 첫 숫자를 잡음.
  - "3개 세트 1,200엔" → 약 30원, "8% 세금 포함 540엔" → 약 70원
  → 고침: `엔/円` 바로 앞 숫자 또는 `¥` 바로 뒤 숫자를 우선.

### 주의 (버그는 아니지만 업로드 전에 알아둘 것)
- `skin/index.xml:42` — 홈 커버 "이번 주 살 만한 것" 기본값이 "상품명 · 298엔" 3개, 링크는 빈 값. 스킨 적용 즉시 홈에 가짜 상품이 뜨고 누르면 같은 페이지로 감. 적용 직후 홈 커버에서 바꾸거나 기본값에서 빼기.
- `skin/skin.html:101` — 섹션 커버 색은 커버 제목이 카테고리 이름과 똑같을 때만 붙음 ("편의점 신상"이면 색 없음).
- `skin/images/script.js:141` — "¥298 쿠키"처럼 ¥가 앞에 오면 가격 분리 안 됨. "상품명 · 298엔" 형식으로 쓰면 됨.
- 따옴표가 들어갈 수 있는 사용자 값이 속성 안에 들어감: `34` 블로그 제목(aria-label), `50` 검색어(data-cat), `20–28` 스킨 옵션, `354` 검색어(value). 티스토리가 escape하는지 테스트 블로그에서 `"`가 들어간 검색어로 한 번 확인 필요. 허브 주소에 `javascript:`를 넣는 건 safeUrl이 막음(확인함).

### 문제없음
- 쓰인 치환자 이름 전부 공식 문서에 있음 (자동 대조)
- `<s_t3>`, 보호글·페이지·공지 치환자 범위 맞음
- [판매 종료]가 여러 번 붙지 않음, 행사 글은 [행사 종료]로 표시

## 2. 웹 인터페이스 가이드라인

- `skin/skin.html:72` — 커버 이미지(첫 화면) `fetchpriority="high"` 추가
- `skin/skin.html:72,110,191,239` — img에 width/height 없음 (aspect-ratio 상자라 영향은 작음)
- 홈에 h1 없음 — 홈에서는 로고를 h1로
- `skin/skin.html:212-213` — `<a href="#" onclick>` → `<button>` (관리자에게만 보임)
- `skin/skin.html:354` — placeholder "상품명, 가게 이름…", `autocomplete="off"`
- `skin/skin.html:178` — 비밀번호 입력 `autocomplete="off"`
- `skin/skin.html:34` — 로고에 `translate="no"` (자동번역이 JAPAN-LOG를 바꾸지 않게)

통과: focus-visible, 본문 건너뛰기 링크, reduced-motion, tabular-nums, min-width:0, 제목 줄 수 제한, keep-all
