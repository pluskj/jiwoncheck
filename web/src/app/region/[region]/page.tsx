import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import {
  REGION_LIST,
  CATEGORY_LIST,
  getRegionLabel,
  getGrantsByRegion,
  SITE_URL,
  CURRENT_YEAR,
} from "@/lib/grants";
import { GrantCard } from "@/components/GrantCard";
import { AdSlot } from "@/components/AdSlot";
import { AlertSignup } from "@/components/AlertSignup";

export function generateStaticParams() {
  return REGION_LIST.map((r) => ({ region: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string }>;
}): Promise<Metadata> {
  const { region } = await params;
  const label = getRegionLabel(region);
  const count = getGrantsByRegion(region).length;
  const title = `${CURRENT_YEAR} ${label} 정부지원금·보조금 총정리 (${count}건) — 자격 자가진단`;
  const description = `${label} 거주자·소상공인·청년·기업이 받을 수 있는 ${count}개 정부지원금과 전국 공통 보조금을 3줄 요약과 O/X 자가진단으로 확인하세요.`;

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/region/${region}/` },
  };
}

export default async function RegionPage({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region } = await params;
  const label = getRegionLabel(region);
  const grants = getGrantsByRegion(region);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <nav className="text-xs text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
          <ArrowLeft className="h-3.5 w-3.5" />
          전체 지원금 홈
        </Link>
      </nav>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <MapPin className="h-3.5 w-3.5" />
          지역별 맞춤 지원금
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {CURRENT_YEAR} {label} 정부지원금·보조금 모아보기 ({grants.length}건)
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {region === "nationwide"
            ? "거주 지역과 관계없이 전국 어디서나 신청 가능한 중앙부처 지원금 목록입니다."
            : `${label} 지자체 특화 지원금과 함께 신청 가능한 전국 공통 지원금을 모두 모았습니다.`}
        </p>

        {region !== "nationwide" && (
          <div className="mt-5 flex flex-wrap gap-2">
            {CATEGORY_LIST.map((cat) => (
              <Link
                key={cat.slug}
                href={`/combo/${region}--${cat.slug}/`}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {label} {cat.label} 지원금만 보기
              </Link>
            ))}
          </div>
        )}
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {grants.map((grant) => (
          <GrantCard key={grant.id} grant={grant} />
        ))}
      </div>

      <AdSlot slotName={`region-${region}-bottom`} />
      <AlertSignup />
    </div>
  );
}
