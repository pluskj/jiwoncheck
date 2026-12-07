"use client";

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  HelpCircle,
} from "lucide-react";
import { ChecklistItem } from "@/lib/grants";

interface EligibilityCheckerProps {
  title: string;
  checklist: ChecklistItem[];
  officialUrl: string;
}

type Answer = "yes" | "no" | null;

export function EligibilityChecker({
  title,
  checklist,
  officialUrl,
}: EligibilityCheckerProps) {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});

  const answeredCount = checklist.filter((item) => answers[item.id] != null).length;
  const allAnswered = answeredCount === checklist.length && checklist.length > 0;

  const failedRequired = checklist.some(
    (item) => item.required && answers[item.id] === "no"
  );
  const allRequiredPassed = checklist
    .filter((item) => item.required)
    .every((item) => answers[item.id] === "yes");

  const progressPct =
    checklist.length > 0 ? Math.round((answeredCount / checklist.length) * 100) : 0;

  const handleSelect = (id: string, val: Answer) => {
    setAnswers((prev) => ({ ...prev, [id]: val }));
  };

  return (
    <section className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Interactive Check
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            O/X 자격 요건 자가진단 ({answeredCount}/{checklist.length})
          </h2>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          진행률 {progressPct}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mt-5 space-y-4">
        {checklist.map((item, idx) => {
          const val = answers[item.id] ?? null;
          return (
            <div
              key={item.id}
              className={`rounded-xl border p-4 transition ${
                val === "yes"
                  ? "border-emerald-200 bg-emerald-50/40"
                  : val === "no"
                    ? "border-rose-200 bg-rose-50/40"
                    : "border-slate-200 bg-slate-50/50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold leading-snug text-slate-900">
                  <span className="mr-1.5 text-blue-600">Q{idx + 1}.</span>
                  {item.question}
                  {item.required ? (
                    <span className="ml-1.5 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                      필수
                    </span>
                  ) : (
                    <span className="ml-1.5 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                      우대
                    </span>
                  )}
                </p>
              </div>

              {item.tip && (
                <p className="mt-1.5 flex items-start gap-1 text-xs text-slate-500">
                  <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{item.tip}</span>
                </p>
              )}

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSelect(item.id, "yes")}
                  className={`flex-1 rounded-lg border py-2 text-xs font-bold transition ${
                    val === "yes"
                      ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                  }`}
                >
                  O · 예 (해당함)
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id, "no")}
                  className={`flex-1 rounded-lg border py-2 text-xs font-bold transition ${
                    val === "no"
                      ? "border-rose-600 bg-rose-600 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50"
                  }`}
                >
                  X · 아니오
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Verdict Banner */}
      {allAnswered && (
        <div
          className={`mt-6 rounded-2xl p-5 ${
            failedRequired
              ? "border border-rose-200 bg-rose-50 text-rose-900"
              : allRequiredPassed
                ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <div className="flex items-start gap-3">
            {failedRequired ? (
              <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
            ) : allRequiredPassed ? (
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
            )}
            <div className="flex-1">
              <h3 className="text-base font-bold">
                {failedRequired
                  ? "필수 자격 요건 중 미충족 항목이 있습니다."
                  : "신청 자격 충족 가능성이 매우 높습니다!"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed opacity-90">
                {failedRequired
                  ? "일부 예외 조항이 있을 수 있으니 공식 공고문을 확인하시거나, 아래 관련 지원금에서 다른 사업을 찾아보세요."
                  : `${title}의 핵심 필수 요건을 모두 충족하셨습니다. 예산 소진 전 공식 접수처에서 상세 서류를 확인하고 신청하세요.`}
              </p>

              {!failedRequired && (
                <a
                  href={officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700"
                >
                  공식 신청 페이지 바로가기
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
