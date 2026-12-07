import Link from "next/link";
import { ArrowRight, Calendar, Building2 } from "lucide-react";
import { Grant, getDdayInfo } from "@/lib/grants";

export function GrantCard({ grant }: { grant: Grant }) {
  const dday = getDdayInfo(grant);

  return (
    <Link
      href={`/grant/${grant.slug}/`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              dday.urgent
                ? "bg-amber-100 text-amber-800"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {dday.label}
          </span>
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
            {grant.regionLabel}
          </span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            {grant.categoryLabel}
          </span>
          <span className="ml-auto text-[11px] text-slate-400">{grant.source}</span>
        </div>

        <h3 className="text-base font-bold leading-snug text-slate-900 group-hover:text-blue-700">
          {grant.title}
        </h3>

        <p className="mt-2 text-sm font-semibold text-blue-700">
          {grant.maxAmountLabel}
        </p>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {grant.targetSummary}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex items-center gap-3 truncate">
          <span className="inline-flex items-center gap-1 truncate">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{grant.organization}</span>
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>{grant.deadlineDate || "상시"}</span>
          </span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-600 group-hover:translate-x-0.5 transition">
          자격 진단
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
