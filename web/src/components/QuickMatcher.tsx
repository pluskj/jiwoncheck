"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { Grant, REGION_LIST, CATEGORY_LIST } from "@/lib/grants";
import { GrantCard } from "./GrantCard";

interface QuickMatcherProps {
  grants: Grant[];
}

export function QuickMatcher({ grants }: QuickMatcherProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [keyword, setKeyword] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState<number>(24);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return grants.filter((g) => {
      const regionMatch =
        selectedRegion === "all" ||
        g.regionSlug === selectedRegion ||
        (selectedRegion !== "nationwide" && g.regionSlug === "nationwide");
      const categoryMatch =
        selectedCategory === "all" || g.categorySlug === selectedCategory;
      const kwMatch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.targetSummary.toLowerCase().includes(q) ||
        g.benefitSummary.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q));
      return regionMatch && categoryMatch && kwMatch;
    });
  }, [grants, selectedRegion, selectedCategory, keyword]);

  const comboHref =
    selectedRegion !== "all" &&
    selectedRegion !== "nationwide" &&
    selectedCategory !== "all"
      ? `/combo/${selectedRegion}--${selectedCategory}/`
      : null;

  return (
    <section
      id="matcher"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5" />
            로그인 없는 30초 맞춤 진단
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
            내 조건에 맞는 지원금 바로 찾기
          </h2>
        </div>

        {(selectedRegion !== "all" ||
          selectedCategory !== "all" ||
          keyword.trim()) && (
          <button
            type="button"
            onClick={() => {
              setSelectedRegion("all");
              setSelectedCategory("all");
              setKeyword("");
            }}
            className="inline-flex items-center gap-1 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            초기화
          </button>
        )}
      </div>

      <div className="mt-6 space-y-5">
        {/* Step 1: 지역 선택 */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            1. 거주지 또는 사업장 지역
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedRegion("all")}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                selectedRegion === "all"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              전체 지역
            </button>
            {REGION_LIST.map((r) => (
              <button
                key={r.slug}
                type="button"
                onClick={() => setSelectedRegion(r.slug)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  selectedRegion === r.slug
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: 대상 선택 */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            2. 해당 대상 · 분야
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                selectedCategory === "all"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              전체 분야
            </button>
            {CATEGORY_LIST.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setSelectedCategory(c.slug)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  selectedCategory === c.slug
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: 키워드 필터 */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="키워드 검색 (예: 월세, 전기요금, 바우처, 전세, 인건비, AI)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5">
        <p className="text-sm font-medium text-slate-700">
          신청 가능성 높은 지원금{" "}
          <span className="font-bold text-blue-600">{filtered.length}건</span>
          {selectedRegion !== "all" && selectedRegion !== "nationwide" && (
            <span className="ml-1 text-xs text-slate-400">
              (전국 공통 지원금 포함)
            </span>
          )}
        </p>

        {comboHref && (
          <Link
            href={comboHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            이 조건 전용 모아보기 페이지 열기
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Results Grid */}
      {filtered.length > 0 ? (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {filtered.slice(0, visibleCount).map((grant) => (
              <GrantCard key={grant.id} grant={grant} />
            ))}
          </div>
          {filtered.length > visibleCount && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                지원금 더 보기 ({visibleCount} / {filtered.length}건)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-4 rounded-2xl bg-slate-50 p-8 text-center text-sm text-slate-500">
          선택한 조건과 일치하는 공고가 없습니다. 키워드를 지우거나 전체 지역으로 넓혀보세요.
        </div>
      )}
    </section>
  );
}
