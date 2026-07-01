# 살랑노트 (Sallang Note) — 프로토타입

> 마음을 살랑이는 기록, 살랑노트  
> 감정은 기록될 때 의미가 되고, 공유될 때 위로가 됩니다.

Notion 기획서를 바탕으로 만든 **MVP 웹 프로토타입**입니다.

## 로컬 실행

Node.js 없이 바로 실행할 수 있습니다.

```bash
python3 -m http.server 8765
```

브라우저에서 http://localhost:8765 를 열고, **모바일 화면**(개발자 도구 → 430px)으로 보는 것을 권장합니다.

## GitHub & Vercel 배포

### 1) GitHub에 올리기

```bash
git remote add origin https://github.com/<YOUR_USERNAME>/sallang_note.git
git push -u origin main
```

### 2) Vercel 연결 (별도 배포 URL)

1. [vercel.com](https://vercel.com) 로그인 → **Add New Project**
2. GitHub 저장소 `sallang_note` 선택
3. Framework Preset: **Other** (정적 HTML — 빌드 명령 없음)
4. Output Directory: `.` (루트)
5. **Deploy** 클릭

배포 후 `https://sallang-note.vercel.app` 형태의 **별도 URL**이 생성됩니다.  
커스텀 도메인도 Vercel 대시보드 → Settings → Domains에서 연결할 수 있습니다.

> `main` 브랜치에 push할 때마다 Vercel이 자동으로 재배포합니다.

## 구현된 MVP 기능

| 기획 항목 | 프로토타입 |
|-----------|-----------|
| 감정 카드 선택 (기본/테마) | 14종 감정 카드, CBT·ACT·DBT·긍정심리 태그 |
| 열린 질문 기반 글쓰기 | 감정별 맞춤 질문 (기획서 30선 기반) |
| AI 피드백 | 감정별 공감 피드백 (우울 감정 10선 포함) |
| 콘텐츠 추천 | 음악·명언·이미지 칩 |
| 감정 캘린더 | 월별 기록 시각화 |
| 비운 감정 보관함 | localStorage 기록 저장·열람 |
| 익명 커뮤니티 | 공감 이모지 반응 |
| 엽서/PDF | 엽서 미리보기 + 인쇄용 PDF 창 |

## 디자인

- 컬러: 연보라 · 아이보리 · 민트 (기획서 디자인 요청 사항)
- 모바일 퍼스트 (max 430px)
- 따뜻한 톤의 UI

## 기술 스택

- HTML / CSS / Vanilla JavaScript (ES Modules)
- localStorage (데이터 영속화)
- 빌드 도구 불필요

## 다음 단계 (정식 개발 시)

- [ ] 실제 AI API 연동 (감정 분석·피드백 생성)
- [ ] 사용자 커스텀 감정 카드
- [ ] 백엔드 & 인증
- [ ] POD 인쇄 연동
- [ ] B2B 화이트라벨 구조

## 참고

- [Notion 기획서](https://successful-grouse-00d.notion.site/1db4b90ebf78808f90e9e95c9bbe52d7)
