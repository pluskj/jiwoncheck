import Link from "next/link";
import { MapPin, Layers, RefreshCw, ArrowUpRight, CheckCircle2 } from "lucide-react";
import {
  getAllGrants,
  getGrantsMeta,
  getActiveRegions,
  getActiveCategories,
  getComboPairs,
  CURRENT_YEAR,
} from "@/lib/grants";
import { QuickMatcher } from "@/components/QuickMatcher";
import { AdSlot } from "@/components/AdSlot";
import { AlertSignup } from "@/components/AlertSignup";

export default function HomePage() {
  const grants = getAllGrants();
  const meta = getGrantsMeta();
  const regions = getActiveRegions();
  const categories = getActiveCategories();
  const combos = getComboPairs();

  const updatedDate = meta.lastUpdated
    ? meta.lastUpdated.slice(0, 10)
    : "2026-12-07";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12 space-y-12">
      {/* Hero */}
      <section className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
          <RefreshCw className="h-3.5 w-3.5" />
          <span>
            보조금24 · 기업마당 매일 자동 동기화 ({updatedDate} 기준 {meta.totalGrants}건)
          </span>
        </div>

        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
          복잡한 정부지원금 공고,
          <br />
          <span className="text-blue-600">3줄 요약과 O/X 자가진단</span>으로 끝
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          회원가입이나 로그인 없이 30초 만에 내가 받을 수 있는 {CURRENT_YEAR} 소상공인·청년·창업·중소기업
          보조금을 확인하고 공식 신청 페이지로 바로 이동하세요.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            100% 무료 · 로그인 불필요
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            공공데이터포털 공식 출처
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            공고별 O/X 자격 체크리스트
          </span>
        </div>
      </section>

      {/* Interactive Matcher */}
      <QuickMatcher grants={grants} />

      <AdSlot slotName="home-mid-banner" />

      {/* Category Hubs */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-bold text-slate-900">대상·분야별 지원금 모아보기</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}/`}
              className="group flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 group-hover:text-blue-700">
                    {cat.label} 지원금
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {cat.count}건
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-500">{cat.desc}</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-600" />
            </Link>
          ))}
        </div>
      </section>

      {/* Region Hubs */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-bold text-slate-900">지역별 지원금 모아보기</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {regions.map((r) => (
            <Link
              key={r.slug}
              href={`/region/${r.slug}/`}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="text-base font-bold text-slate-900">{r.label}</div>
              <div className="mt-1 text-xs font-medium text-blue-600">
                지원금 {r.count}건
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Long-tail pSEO Combo Links */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">
          인기 지역 × 대상별 맞춤 지원금 바로가기
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          지역별 특화 공고와 전국 공통 지원금을 한 번에 모아볼 수 있습니다.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {combos.map((item) => (
            <Link
              key={item.combo}
              href={`/combo/${item.combo}/`}
              className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              {CURRENT_YEAR} {item.regionLabel} {item.categoryLabel} 지원금 ({item.count})
            </Link>
          ))}
        </div>
      </section>

      {/* Email Alert CTA */}
      <AlertSignup />
    </div>
  );
}
