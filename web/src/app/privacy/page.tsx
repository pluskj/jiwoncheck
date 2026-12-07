import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_URL } from "@/lib/grants";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "지원금체크(JiwonCheck)의 개인정보처리방침 및 광고 쿠키 안내입니다.",
  alternates: { canonical: `${SITE_URL}/privacy/` },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600">
        <ArrowLeft className="h-3.5 w-3.5" />
        홈으로 돌아가기
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-slate-700">
        <h1 className="text-2xl font-extrabold text-slate-900">개인정보처리방침</h1>
        <p className="text-xs text-slate-400">시행일: 2026년 12월 7일</p>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. 수집하는 개인정보 항목</h2>
          <p>
            지원금체크(JiwonCheck)는 회원가입 및 로그인 없이 모든 지원금 조회와 O/X 자격 자가진단 기능을
            무료로 제공합니다. 사용자가 자가진단 체크리스트에서 선택한 응답은 브라우저 내에서만 처리되며
            별도 서버에 저장되지 않습니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. 쿠키 및 제3자 광고 (Google AdSense)</h2>
          <p>
            본 사이트는 서비스 운영을 위해 Google AdSense 등 제3자 광고 네트워크를 사용할 수 있습니다.
            Google을 포함한 제3자 광고 사업자는 쿠키를 사용하여 사용자의 이전 방문 기록을 기반으로
            맞춤형 광고를 제공할 수 있습니다.
          </p>
          <p>
            사용자는{" "}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              Google 광고 설정
            </a>
            에서 맞춤형 광고를 언제든지 해제할 수 있습니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. 외부 링크 및 면책</h2>
          <p>
            본 사이트는 공공데이터포털(보조금24) 및 중소벤처기업부(기업마당)의 공식 신청 페이지로
            연결되는 외부 링크를 제공합니다. 외부 기관 사이트의 개인정보 처리방침은 해당 기관의
            정책을 따릅니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. 문의처</h2>
          <p>
            서비스 및 개인정보 관련 문의는 GitHub 저장소 이슈 또는 서비스 운영 이메일을 통해
            접수하실 수 있습니다.
          </p>
        </section>
      </div>
    </article>
  );
}
