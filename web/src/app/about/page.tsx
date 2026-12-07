import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Database, RefreshCw } from "lucide-react";
import { SITE_URL } from "@/lib/grants";

export const metadata: Metadata = {
  title: "서비스 소개",
  description: "지원금체크(JiwonCheck)의 공공데이터 출처 및 자동 업데이트 안내입니다.",
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600">
        <ArrowLeft className="h-3.5 w-3.5" />
        홈으로 돌아가기
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-slate-700">
        <div className="flex items-center gap-2 text-blue-600 font-semibold text-xs">
          <ShieldCheck className="h-4 w-4" />
          <span>About JiwonCheck</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          지원금체크 — 복잡한 정부지원금을 3줄로 쉽게
        </h1>
        <p>
          지원금체크(JiwonCheck)는 중앙부처와 전국 지자체에서 매일 발표되는 수많은 지원사업·보조금
          공고를 누구나 로그인 없이 30초 만에 확인하고, O/X 자가진단으로 신청 가능 여부를 점검할 수
          있도록 만든 무료 공공정보 큐레이션 서비스입니다.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <Database className="h-4 w-4 text-blue-600" />
              공식 공공데이터 출처
            </div>
            <p className="text-xs text-slate-600">
              행정안전부 보조금24 OpenAPI(공공데이터포털)와 중소벤처기업부 기업마당(Bizinfo)
              공식 OpenAPI 데이터를 기반으로 합니다.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <RefreshCw className="h-4 w-4 text-blue-600" />
              매일 자동 동기화
            </div>
            <p className="text-xs text-slate-600">
              매일 오전 7시(KST) 자동 수집 파이프라인이 신규 공고와 마감일을 갱신하여 최신 상태를
              유지합니다.
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
