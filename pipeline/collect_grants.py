#!/usr/bin/env python3
"""
지원금체크 (JiwonCheck) 자동 데이터 수집 & AI 요약 파이프라인

- 공공데이터포털 보조금24 API (DATA_GO_KR_API_KEY)
- 중소벤처기업부 기업마당 API (BIZINFO_API_KEY)
- 선택적 Gemini API 3줄 요약 & O/X 자격 체크리스트 생성 (GEMINI_API_KEY)
- API 키 미설정 시 seed_grants.json을 기반으로 정규화 데이터 출력

외부 패키지 없이 Python 표준 라이브러리만으로 동작합니다.
"""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any

KST = timezone(timedelta(hours=9))
ROOT_DIR = Path(__file__).resolve().parent.parent
PIPELINE_DIR = ROOT_DIR / "pipeline"
WEB_DATA_DIR = ROOT_DIR / "web" / "src" / "data"
SEED_PATH = PIPELINE_DIR / "seed_grants.json"
OUT_GRANTS_PATH = WEB_DATA_DIR / "grants.json"
OUT_META_PATH = WEB_DATA_DIR / "meta.json"

REGION_KEYWORDS = [
    ("seoul", "서울", ["서울"]),
    ("gyeonggi", "경기", ["경기"]),
    ("busan", "부산", ["부산"]),
    ("incheon", "인천", ["인천"]),
    ("daegu", "대구", ["대구"]),
    ("daejeon", "대전", ["대전"]),
    ("gwangju", "광주", ["광주"]),
    ("ulsan", "울산", ["울산"]),
    ("sejong", "세종", ["세종"]),
    ("gangwon", "강원", ["강원"]),
    ("chungbuk", "충북", ["충북", "충청북"]),
    ("chungnam", "충남", ["충남", "충청남"]),
    ("jeonbuk", "전북", ["전북", "전라북"]),
    ("jeonnam", "전남", ["전남", "전라남"]),
    ("gyeongbuk", "경북", ["경북", "경상북"]),
    ("gyeongnam", "경남", ["경남", "경상남"]),
    ("jeju", "제주", ["제주"]),
]

CATEGORY_KEYWORDS = [
    ("small-business", "소상공인", ["소상공인", "자영업", "전통시장", "소공인", "임대료", "배달", "폐업", "매출"]),
    ("startup", "창업", ["창업", "스타트업", "예비창업", "초기창업", "사업화", "액셀러레이팅"]),
    ("youth", "청년", ["청년", "대학생", "취업", "월세", "도약계좌", "신혼", "구직"]),
    ("sme", "중소기업", ["중소기업", "R&D", "수출", "스마트공장", "바우처", "기술개발", "고용장려금", "법인"]),
    ("housing-welfare", "주거·복지", ["주거", "전세", "출산", "육아", "난방", "에너지", "의료", "복지", "장애", "어르신"]),
]


def load_dotenv(env_path: Path) -> None:
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def http_get_json(url: str, timeout: int = 20) -> Any:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "JiwonCheckBot/1.0 (+https://jiwoncheck.kr)",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def http_post_json(url: str, payload: dict[str, Any], timeout: int = 30) -> Any:
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def detect_region(text: str) -> tuple[str, str]:
    for slug, label, kws in REGION_KEYWORDS:
        if any(kw in text for kw in kws):
            return slug, label
    return "nationwide", "전국"


def detect_category(text: str) -> tuple[str, str]:
    for slug, label, kws in CATEGORY_KEYWORDS:
        if any(kw in text for kw in kws):
            return slug, label
    return "housing-welfare", "주거·복지"


def make_slug(source: str, raw_id: str, title: str) -> str:
    short_hash = hashlib.md5(f"{source}:{raw_id}:{title}".encode("utf-8")).hexdigest()[:8]
    prefix = re.sub(r"[^a-z0-9]+", "-", source.lower()).strip("-")
    return f"{prefix}-{short_hash}"


def extract_deadline(period_text: str) -> str | None:
    if not period_text:
        return None
    matches = re.findall(r"(20\d{2})[.\-/년\s]+(\d{1,2})[.\-/월\s]+(\d{1,2})", period_text)
    if not matches:
        return None
    y, m, d = matches[-1]
    try:
        dt = datetime(int(y), int(m), int(d))
        return dt.strftime("%Y-%m-%d")
    except ValueError:
        return None


def clean_text(raw: Any) -> str:
    text = re.sub(r"<[^>]+>", " ", str(raw or ""))
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def fetch_gov24(api_key: str, per_page: int = 100, max_pages: int = 2) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for page in range(1, max_pages + 1):
        params = urllib.parse.urlencode(
            {
                "page": page,
                "perPage": per_page,
                "serviceKey": api_key,
            }
        )
        url = f"https://api.odcloud.kr/api/gov24/v3/serviceList?{params}"
        data = http_get_json(url)
        page_items = data.get("data", [])
        if not page_items:
            break
        items.extend(page_items)
    results: list[dict[str, Any]] = []

    for item in items:
        raw_id = clean_text(item.get("서비스ID", ""))
        title = clean_text(item.get("서비스명", ""))
        if not title:
            continue
        org = clean_text(item.get("소관기관명", "정부/지자체")) or "정부/지자체"
        purpose = clean_text(item.get("서비스목적요약", ""))
        target = clean_text(item.get("지원대상", ""))
        criteria = clean_text(item.get("선정기준", ""))
        benefit = clean_text(item.get("지원내용", ""))
        period = clean_text(item.get("신청기한", "상시신청")) or "상시신청"
        apply_method = clean_text(item.get("신청방법", "온라인 또는 방문 신청"))
        detail_url = str(item.get("상세조회URL", "https://www.gov.kr")).strip()

        combined = f"{title} {org} {purpose} {target} {benefit}"
        region_slug, region_label = detect_region(f"{org} {title} {target}")
        cat_slug, cat_label = detect_category(combined)

        results.append(
            {
                "id": f"gov24-{raw_id or hashlib.md5(title.encode()).hexdigest()[:8]}",
                "slug": make_slug("gov24", raw_id, title),
                "source": "보조금24",
                "title": title,
                "organization": org,
                "regionSlug": region_slug,
                "regionLabel": region_label,
                "categorySlug": cat_slug,
                "categoryLabel": cat_label,
                "maxAmountLabel": extract_amount_label(benefit) or "맞춤 지원 (상세 확인)",
                "deadlineText": period,
                "deadlineDate": extract_deadline(period),
                "isAlwaysOpen": "상시" in period or "예산" in period,
                "targetSummary": target[:180] if target else purpose[:180],
                "benefitSummary": benefit[:240] if benefit else purpose[:240],
                "criteriaSummary": criteria[:200],
                "applyMethod": apply_method[:160],
                "officialUrl": detail_url,
                "tags": build_tags(region_label, cat_label, title),
            }
        )
    return results


def fetch_bizinfo(api_key: str, count: int = 150) -> list[dict[str, Any]]:
    params = urllib.parse.urlencode(
        {
            "crtfcKey": api_key,
            "dataType": "json",
            "searchCnt": count,
        }
    )
    url = f"https://www.bizinfo.go.kr/uss/rss/bizinfoApi.do?{params}"
    data = http_get_json(url)
    items = data.get("jsonArray", [])
    results: list[dict[str, Any]] = []

    for item in items:
        raw_id = str(item.get("pblancId", "")).strip()
        title = str(item.get("pblancNm", "")).strip()
        if not title:
            continue
        org = str(item.get("jrsdInsttNm", "중소벤처기업부")).strip()
        target = str(item.get("trgetNm", "중소기업 및 소상공인")).strip()
        summary = re.sub(r"<[^>]+>", " ", str(item.get("bsnsSumryCn", "")))
        summary = re.sub(r"\s+", " ", html.unescape(summary)).strip()
        period = str(item.get("reqstBeginEndDe", "공고문 확인")).strip()
        raw_url = str(item.get("pblancUrl", "")).strip()
        detail_url = (
            raw_url
            if raw_url.startswith("http")
            else f"https://www.bizinfo.go.kr{raw_url}" if raw_url else "https://www.bizinfo.go.kr"
        )

        combined = f"{title} {org} {target} {summary}"
        region_slug, region_label = detect_region(f"{org} {title}")
        cat_slug, cat_label = detect_category(combined)

        results.append(
            {
                "id": f"bizinfo-{raw_id or hashlib.md5(title.encode()).hexdigest()[:8]}",
                "slug": make_slug("bizinfo", raw_id, title),
                "source": "기업마당",
                "title": title,
                "organization": org,
                "regionSlug": region_slug,
                "regionLabel": region_label,
                "categorySlug": cat_slug,
                "categoryLabel": cat_label,
                "maxAmountLabel": extract_amount_label(summary) or "사업비·바우처 지원",
                "deadlineText": period,
                "deadlineDate": extract_deadline(period),
                "isAlwaysOpen": "상시" in period or "예산" in period,
                "targetSummary": target[:180],
                "benefitSummary": summary[:240] or title,
                "criteriaSummary": "",
                "applyMethod": "온라인 접수 (공고 상세 링크 확인)",
                "officialUrl": detail_url,
                "tags": build_tags(region_label, cat_label, title),
            }
        )
    return results


def extract_amount_label(text: str) -> str:
    if not text:
        return ""
    m = re.search(r"(최대\s*)?(\d{1,3}(?:,\d{3})*|\d+(?:\.\d+)?)\s*(억|천만|백만|만)\s*원", text)
    if m:
        return m.group(0).strip()
    return ""


def build_tags(region_label: str, cat_label: str, title: str) -> list[str]:
    tags = [region_label, cat_label]
    for kw in ["바우처", "융자", "보조금", "장려금", "월세", "R&D", "수출", "교육", "임대료"]:
        if kw in title and kw not in tags:
            tags.append(kw)
    return tags[:5]


def build_fallback_enrichment(grant: dict[str, Any]) -> dict[str, Any]:
    region = grant["regionLabel"]
    cat = grant["categoryLabel"]
    summary3 = [
        f"지원 대상: {grant['targetSummary'] or f'{region} 소재 {cat} 대상'}",
        f"핵심 혜택: {grant['maxAmountLabel']} ({grant['benefitSummary'][:90]})",
        f"신청 기간: {grant['deadlineText']} · {grant['applyMethod'][:60]}",
    ]
    checklist = [
        {
            "id": "c1",
            "question": f"현재 거주지 또는 사업장 소재지가 '{region}' 기준에 해당하시나요?"
            if region != "전국"
            else "대한민국 거주자 또는 국내 등록 사업자이신가요?",
            "required": True,
            "tip": "주민등록등본 또는 사업자등록증상 소재지 기준으로 확인합니다.",
        },
        {
            "id": "c2",
            "question": f"'{cat}' 기본 지원 대상 요건({grant['targetSummary'][:45]}...)을 충족하시나요?",
            "required": True,
            "tip": "세부 연령·업력·매출 기준은 공식 공고문에서 최종 확인하세요.",
        },
        {
            "id": "c3",
            "question": "국세·지방세 체납이나 동일·유사 사업 중복 수혜 제한에 해당하지 않으시나요?",
            "required": True,
            "tip": "대부분의 정부지원사업은 체납 및 중복 수혜를 제한합니다.",
        },
    ]
    faqs = [
        {
            "q": f"{grant['title']} 신청 마감일은 언제인가요?",
            "a": f"공고 기준 신청 기간은 '{grant['deadlineText']}'입니다. 예산 소진 시 조기 마감될 수 있어 빠른 확인이 필요합니다.",
        },
        {
            "q": f"{grant['title']}은 어디서 신청할 수 있나요?",
            "a": f"소관기관은 {grant['organization']}이며, {grant['applyMethod']} 방식으로 접수합니다. 페이지 내 공식 신청 바로가기 버튼을 이용하세요.",
        },
    ]
    return {
        "summary3Lines": summary3,
        "checklist": checklist,
        "faqs": faqs,
        "aiGenerated": False,
    }


def enrich_with_gemini(grant: dict[str, Any], api_key: str) -> dict[str, Any] | None:
    prompt = (
        "너는 한국 정부지원금·보조금 전문 에디터다. 아래 공고 정보를 바탕으로 JSON만 출력하라.\n"
        "형식:\n"
        '{"summary3Lines": ["문장1", "문장2", "문장3"], '
        '"checklist": [{"id": "c1", "question": "O/X 질문", "required": true, "tip": "짧은 팁"}], '
        '"faqs": [{"q": "질문", "a": "답변"}]}\n'
        "규칙: summary3Lines는 정확히 3개, checklist는 3~4개, faqs는 2~3개. 과장 없이 사실만 간결하게.\n\n"
        f"공고명: {grant['title']}\n"
        f"기관: {grant['organization']}\n"
        f"지역: {grant['regionLabel']} / 분야: {grant['categoryLabel']}\n"
        f"대상: {grant['targetSummary']}\n"
        f"혜택: {grant['benefitSummary']}\n"
        f"선정기준: {grant.get('criteriaSummary', '')}\n"
        f"신청기한: {grant['deadlineText']}\n"
        f"신청방법: {grant['applyMethod']}\n"
    )
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={urllib.parse.quote(api_key)}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json",
        },
    }
    try:
        res = http_post_json(url, payload, timeout=25)
        text = res["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(text)
        if (
            isinstance(parsed.get("summary3Lines"), list)
            and len(parsed["summary3Lines"]) >= 3
            and isinstance(parsed.get("checklist"), list)
        ):
            return {
                "summary3Lines": parsed["summary3Lines"][:3],
                "checklist": parsed["checklist"][:5],
                "faqs": parsed.get("faqs", [])[:3],
                "aiGenerated": True,
            }
    except Exception as exc:
        print(f"[WARN] Gemini 요약 실패 ({grant['id']}): {exc}", file=sys.stderr)
    return None


def main() -> int:
    load_dotenv(ROOT_DIR / ".env")
    WEB_DATA_DIR.mkdir(parents=True, exist_ok=True)

    gov24_key = os.environ.get("DATA_GO_KR_API_KEY", "").strip()
    bizinfo_key = os.environ.get("BIZINFO_API_KEY", "").strip()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()

    existing_by_id: dict[str, dict[str, Any]] = {}
    if OUT_GRANTS_PATH.exists():
        try:
            for g in json.loads(OUT_GRANTS_PATH.read_text(encoding="utf-8")):
                existing_by_id[g["id"]] = g
        except Exception:
            pass

    collected: list[dict[str, Any]] = []

    if gov24_key:
        try:
            gov24_items = fetch_gov24(gov24_key)
            print(f"[INFO] 보조금24 수집 완료: {len(gov24_items)}건")
            collected.extend(gov24_items)
        except Exception as exc:
            print(f"[WARN] 보조금24 API 호출 실패: {exc}", file=sys.stderr)

    if bizinfo_key:
        try:
            bizinfo_items = fetch_bizinfo(bizinfo_key)
            print(f"[INFO] 기업마당 수집 완료: {len(bizinfo_items)}건")
            collected.extend(bizinfo_items)
        except Exception as exc:
            print(f"[WARN] 기업마당 API 호출 실패: {exc}", file=sys.stderr)

    if not collected:
        print("[INFO] 활성 API 키가 없거나 수집 결과가 없어 시드 데이터(seed_grants.json)를 사용합니다.")
        if SEED_PATH.exists():
            collected = json.loads(SEED_PATH.read_text(encoding="utf-8"))
        else:
            print("[ERROR] seed_grants.json 파일이 없습니다.", file=sys.stderr)
            return 1

    # Deduplicate by id
    deduped: dict[str, dict[str, Any]] = {}
    for item in collected:
        deduped[item["id"]] = item

    now_iso = datetime.now(KST).isoformat(timespec="seconds")
    enriched_grants: list[dict[str, Any]] = []
    ai_calls = 0

    for grant_id, grant in deduped.items():
        if "summary3Lines" in grant and "checklist" in grant and "faqs" in grant:
            grant.setdefault("updatedAt", now_iso)
            enriched_grants.append(grant)
            continue

        cached = existing_by_id.get(grant_id)
        if cached and cached.get("summary3Lines") and cached.get("checklist"):
            grant["summary3Lines"] = cached["summary3Lines"]
            grant["checklist"] = cached["checklist"]
            grant["faqs"] = cached.get("faqs", [])
            grant["aiGenerated"] = cached.get("aiGenerated", False)
            grant["updatedAt"] = cached.get("updatedAt", now_iso)
            enriched_grants.append(grant)
            continue

        enrichment = None
        if gemini_key and ai_calls < 20:
            enrichment = enrich_with_gemini(grant, gemini_key)
            if enrichment:
                ai_calls += 1

        if not enrichment:
            enrichment = build_fallback_enrichment(grant)

        grant.update(enrichment)
        grant["updatedAt"] = now_iso
        enriched_grants.append(grant)

    # Sort: upcoming deadlines first, then always-open
    def sort_key(g: dict[str, Any]) -> tuple[int, str]:
        d = g.get("deadlineDate")
        if d:
            return (0, d)
        return (1, g.get("title", ""))

    enriched_grants.sort(key=sort_key)

    region_counts: dict[str, int] = {}
    category_counts: dict[str, int] = {}
    for g in enriched_grants:
        region_counts[g["regionSlug"]] = region_counts.get(g["regionSlug"], 0) + 1
        category_counts[g["categorySlug"]] = category_counts.get(g["categorySlug"], 0) + 1

    meta = {
        "lastUpdated": now_iso,
        "totalGrants": len(enriched_grants),
        "regionCounts": region_counts,
        "categoryCounts": category_counts,
        "sourcesUsed": sorted({g["source"] for g in enriched_grants}),
    }

    OUT_GRANTS_PATH.write_text(
        json.dumps(enriched_grants, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    OUT_META_PATH.write_text(
        json.dumps(meta, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"[OK] 총 {len(enriched_grants)}건 저장 완료 -> {OUT_GRANTS_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
