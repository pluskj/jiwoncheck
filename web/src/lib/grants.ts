import grantsData from "@/data/grants.json";
import metaData from "@/data/meta.json";

export interface ChecklistItem {
  id: string;
  question: string;
  required: boolean;
  tip: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Grant {
  id: string;
  slug: string;
  source: string;
  title: string;
  organization: string;
  regionSlug: string;
  regionLabel: string;
  categorySlug: string;
  categoryLabel: string;
  maxAmountLabel: string;
  deadlineText: string;
  deadlineDate: string | null;
  isAlwaysOpen: boolean;
  targetSummary: string;
  benefitSummary: string;
  criteriaSummary: string;
  applyMethod: string;
  officialUrl: string;
  tags: string[];
  summary3Lines: string[];
  checklist: ChecklistItem[];
  faqs: FaqItem[];
  aiGenerated?: boolean;
  updatedAt?: string;
}

export interface GrantsMeta {
  lastUpdated: string;
  totalGrants: number;
  regionCounts: Record<string, number>;
  categoryCounts: Record<string, number>;
  sourcesUsed: string[];
}

export const CURRENT_YEAR = new Date(
  Date.now() + 9 * 60 * 60 * 1000
).getUTCFullYear();

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://jiwon.mpluskj.com"
).replace(/\/$/, "");

export const REGION_LIST = [
  { slug: "nationwide", label: "전국" },
  { slug: "seoul", label: "서울" },
  { slug: "gyeonggi", label: "경기" },
  { slug: "busan", label: "부산" },
  { slug: "incheon", label: "인천" },
  { slug: "daegu", label: "대구" },
  { slug: "daejeon", label: "대전" },
  { slug: "gwangju", label: "광주" },
  { slug: "ulsan", label: "울산" },
  { slug: "sejong", label: "세종" },
  { slug: "gangwon", label: "강원" },
  { slug: "chungbuk", label: "충북" },
  { slug: "chungnam", label: "충남" },
  { slug: "jeonbuk", label: "전북" },
  { slug: "jeonnam", label: "전남" },
  { slug: "gyeongbuk", label: "경북" },
  { slug: "gyeongnam", label: "경남" },
  { slug: "jeju", label: "제주" },
] as const;

export const CATEGORY_LIST = [
  { slug: "small-business", label: "소상공인", desc: "전기요금·임대료·경영안정·디지털 바우처" },
  { slug: "youth", label: "청년", desc: "월세·구직수당·자격증 응시료·전세이자" },
  { slug: "startup", label: "창업", desc: "예비창업패키지·초기창업·AI/기술 사업화" },
  { slug: "sme", label: "중소기업", desc: "수출바우처·고용장려금·스마트공장" },
  { slug: "housing-welfare", label: "주거·복지", desc: "신생아 특례대출·에너지바우처·생활지원" },
] as const;

const grants = grantsData as Grant[];
const meta = metaData as GrantsMeta;

export function getAllGrants(): Grant[] {
  return grants;
}

export function getGrantsMeta(): GrantsMeta {
  return meta;
}

export function getGrantBySlug(slug: string): Grant | undefined {
  return grants.find((g) => g.slug === slug);
}

export function getRegionLabel(regionSlug: string): string {
  const found = REGION_LIST.find((r) => r.slug === regionSlug);
  if (found) return found.label;
  const fromData = grants.find((g) => g.regionSlug === regionSlug);
  return fromData ? fromData.regionLabel : regionSlug;
}

export function getCategoryInfo(categorySlug: string) {
  return (
    CATEGORY_LIST.find((c) => c.slug === categorySlug) || {
      slug: categorySlug,
      label: categorySlug,
      desc: "맞춤 정부지원금 및 보조금",
    }
  );
}

export function getGrantsByRegion(regionSlug: string): Grant[] {
  if (regionSlug === "nationwide") {
    return grants.filter((g) => g.regionSlug === "nationwide");
  }
  // 지역 특화 공고 + 전국 공통 공고를 함께 노출 (사용자 실질 혜택 극대화)
  return grants.filter(
    (g) => g.regionSlug === regionSlug || g.regionSlug === "nationwide"
  );
}

export function getGrantsByCategory(categorySlug: string): Grant[] {
  return grants.filter((g) => g.categorySlug === categorySlug);
}

export function getGrantsByCombo(regionSlug: string, categorySlug: string): Grant[] {
  return grants.filter(
    (g) =>
      g.categorySlug === categorySlug &&
      (g.regionSlug === regionSlug || g.regionSlug === "nationwide")
  );
}

export function getActiveRegions(): { slug: string; label: string; count: number }[] {
  return REGION_LIST.map((r) => ({
    ...r,
    count: getGrantsByRegion(r.slug).length,
  }));
}

export function getActiveCategories(): {
  slug: string;
  label: string;
  desc: string;
  count: number;
}[] {
  return CATEGORY_LIST.map((c) => ({
    ...c,
    count: getGrantsByCategory(c.slug).length,
  }));
}

export function getComboPairs(): {
  combo: string;
  regionSlug: string;
  regionLabel: string;
  categorySlug: string;
  categoryLabel: string;
  count: number;
}[] {
  const pairs: {
    combo: string;
    regionSlug: string;
    regionLabel: string;
    categorySlug: string;
    categoryLabel: string;
    count: number;
  }[] = [];

  for (const r of REGION_LIST) {
    if (r.slug === "nationwide") continue;
    for (const c of CATEGORY_LIST) {
      const matched = getGrantsByCombo(r.slug, c.slug);
      if (matched.length > 0) {
        pairs.push({
          combo: `${r.slug}--${c.slug}`,
          regionSlug: r.slug,
          regionLabel: r.label,
          categorySlug: c.slug,
          categoryLabel: c.label,
          count: matched.length,
        });
      }
    }
  }
  return pairs;
}

export function parseComboSlug(combo: string): {
  regionSlug: string;
  categorySlug: string;
} | null {
  const parts = combo.split("--");
  if (parts.length !== 2) return null;
  return { regionSlug: parts[0], categorySlug: parts[1] };
}

export function getRelatedGrants(current: Grant, limit = 3): Grant[] {
  return grants
    .filter((g) => g.slug !== current.slug)
    .sort((a, b) => {
      const scoreA =
        (a.categorySlug === current.categorySlug ? 2 : 0) +
        (a.regionSlug === current.regionSlug ? 1 : 0);
      const scoreB =
        (b.categorySlug === current.categorySlug ? 2 : 0) +
        (b.regionSlug === current.regionSlug ? 1 : 0);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export function getDdayInfo(grant: Grant): {
  label: string;
  urgent: boolean;
} {
  if (grant.isAlwaysOpen || !grant.deadlineDate) {
    return { label: "상시접수", urgent: false };
  }
  const today = new Date();
  const target = new Date(`${grant.deadlineDate}T23:59:59+09:00`);
  const diffDays = Math.ceil(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return { label: "마감", urgent: false };
  if (diffDays === 0) return { label: "오늘 마감", urgent: true };
  if (diffDays <= 14) return { label: `D-${diffDays}`, urgent: true };
  return { label: `D-${diffDays}`, urgent: false };
}
