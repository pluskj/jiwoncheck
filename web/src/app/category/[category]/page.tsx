import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import {
  CATEGORY_LIST,
  REGION_LIST,
  getCategoryInfo,
  getGrantsByCategory,
  SITE_URL,
  CURRENT_YEAR,
} from "@/lib/grants";
import { GrantCard } from "@/components/GrantCard";
import { AdSlot } from "@/components/AdSlot";
import { AlertSignup } from "@/components/AlertSignup";

export function generateStaticParams() {
  return CATEGORY_LIST.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const info = getCategoryInfo(category);
  const count = getGrantsByCategory(category).length;
  const title = `${CURRENT_YEAR} ${info.label} 정부지원금·보조금 총정리 (${count}건) — 3줄 요약`;
  const description = `${info.label} 대상 핵심 지원사업(${info.desc}) ${count}건을 로그인 없이 O/X 자격 자가진단으로 바로 확인하세요.`;

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/category/${category}/` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const info = getCategoryInfo(category);
  const grants = getGrantsByCategory(category);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <nav className="text-xs text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
          <ArrowLeft className="h-3.5 w-3.5" />
          전체 지원금 홈
        </Link>
      </nav>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Layers className="h-3.5 w-3.5" />
          대상·분야별 지원금
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {CURRENT_YEAR} {info.label} 정부지원금 모아보기 ({grants.length}건)
        </h1>
        <p className="mt-2 text-sm text-slate-600">{info.desc}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {REGION_LIST.filter((r) => r.slug !== "nationwide").map((r) => (
            <Link
              key={r.slug}
              href={`/combo/${r.slug}--${category}/`}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              {r.label} {info.label} 지원금
            </Link>
          ))}
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {grants.map((grant) => (
          <GrantCard key={grant.id} grant={grant} />
        ))}
      </div>

      <AdSlot slotName={`category-${category}-bottom`} />
      <AlertSignup />
    </div>
  );
}
