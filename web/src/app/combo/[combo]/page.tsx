import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import {
  getComboPairs,
  parseComboSlug,
  getRegionLabel,
  getCategoryInfo,
  getGrantsByCombo,
  SITE_URL,
  CURRENT_YEAR,
} from "@/lib/grants";
import { GrantCard } from "@/components/GrantCard";
import { AdSlot } from "@/components/AdSlot";
import { AlertSignup } from "@/components/AlertSignup";

export function generateStaticParams() {
  return getComboPairs().map((item) => ({ combo: item.combo }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ combo: string }>;
}): Promise<Metadata> {
  const { combo } = await params;
  const parsed = parseComboSlug(combo);
  if (!parsed) return {};

  const regionLabel = getRegionLabel(parsed.regionSlug);
  const catInfo = getCategoryInfo(parsed.categorySlug);
  const count = getGrantsByCombo(parsed.regionSlug, parsed.categorySlug).length;

  const title = `${CURRENT_YEAR} ${regionLabel} ${catInfo.label} 지원금·보조금 (${count}건) — 자격 자가진단`;
  const description = `${regionLabel} 지역 ${catInfo.label} 대상 지원사업 ${count}건(전국 공통 포함). 로그인 없이 3줄 요약과 O/X 자가진단으로 신청 가능 여부를 확인하세요.`;

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/combo/${combo}/` },
  };
}

export default async function ComboPage({
  params,
}: {
  params: Promise<{ combo: string }>;
}) {
  const { combo } = await params;
  const parsed = parseComboSlug(combo);
  if (!parsed) notFound();

  const regionLabel = getRegionLabel(parsed.regionSlug);
  const catInfo = getCategoryInfo(parsed.categorySlug);
  const grants = getGrantsByCombo(parsed.regionSlug, parsed.categorySlug);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
          <ArrowLeft className="h-3.5 w-3.5" />
          홈
        </Link>
        <span>/</span>
        <Link href={`/region/${parsed.regionSlug}/`} className="hover:text-blue-600">
          {regionLabel} 지원금
        </Link>
        <span>/</span>
        <Link href={`/category/${parsed.categorySlug}/`} className="hover:text-blue-600">
          {catInfo.label}
        </Link>
      </nav>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <Sparkles className="h-3.5 w-3.5" />
          지역 × 대상 맞춤 큐레이션
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {CURRENT_YEAR} {regionLabel} {catInfo.label} 지원금 ({grants.length}건)
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {regionLabel} 소재 {catInfo.label}이 신청할 수 있는 지역 특화 공고와 전국 공통 지원사업을
          한곳에 모았습니다. 각 카드를 눌러 O/X 자격 자가진단을 진행해보세요.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {grants.map((grant) => (
          <GrantCard key={grant.id} grant={grant} />
        ))}
      </div>

      <AdSlot slotName={`combo-${combo}-bottom`} />
      <AlertSignup />
    </div>
  );
}
