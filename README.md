# 지원금체크 (JiwonCheck) — 자동화 정부지원금·보조금 pSEO 허브

공공데이터포털(**보조금24 API**)과 **기업마당(Bizinfo) API**에서 매일 신규 정부지원사업·보조금 공고를 자동 수집하고, AI로 3줄 요약 및 O/X 자격 자가진단 체크리스트를 생성해 **정적 pSEO 웹 페이지로 자동 배포**하는 수익화 시스템입니다.

## 아키텍처

```text
[매일 07:00 KST GitHub Actions]
   ├── 1. pipeline/collect_grants.py
   │     ├── 보조금24 OpenAPI (행정안전부)
   │     ├── 기업마당 OpenAPI (중소벤처기업부)
   │     └── Gemini API (3줄 요약 · O/X 자격체크 · FAQ 자동 생성, 미설정 시 규칙 기반 폴백)
   ├── 2. web/src/data/grants.json 갱신
   ├── 3. Next.js 정적 빌드 (output: 'export')
   │     ├── / (30초 맞춤 지원금 진단기 + 마감 임박 + 카테고리/지역 허브)
   │     ├── /grant/[slug] (개별 공고 3줄 요약 + O/X 자가진단 + JSON-LD FAQ)
   │     ├── /region/[region] (지역별 pSEO 페이지)
   │     ├── /category/[category] (대상별 pSEO 페이지)
   │     └── /combo/[combo] (지역 × 대상 교차 롱테일 pSEO 페이지)
   └── 4. Cloudflare Pages / Vercel 무료 정적 배포
```

## 빠른 시작

### 1. 환경 변수 설정
`.env.example`을 복사해 `.env` 파일을 만들고 발급받은 API 키를 입력합니다.
- `DATA_GO_KR_API_KEY`: 공공데이터포털 보조금24 API 인증키 (https://www.data.go.kr)
- `BIZINFO_API_KEY`: 기업마당 지원사업 API 인증키 (https://www.bizinfo.go.kr)
- `GEMINI_API_KEY`: (선택) 공고문 자동 3줄 요약 및 체크리스트 생성용

### 2. 데이터 수집 파이프라인 실행
```bat
run_pipeline.bat
```
*(API 키가 없어도 내장된 시드 데이터로 바로 웹앱을 실행할 수 있습니다.)*

### 3. 로컬 웹앱 실행
```bat
run_dev.bat
```

## 수익화 연동 가이드
1. **Google AdSense**: `web/src/components/AdSlot.tsx`에 발급받은 `ca-pub-XXXXXXXXXXXXXXXX` 및 슬롯 ID 입력
2. **구글/네이버 검색 등록**: 배포 후 `/sitemap.xml`을 Google Search Console 및 네이버 서치어드바이저에 제출
3. **알림 구독/제휴 확장**: `web/src/components/AlertSignup.tsx`를 Stibee / Tally / Formspree / 자체 Webhook에 연결
