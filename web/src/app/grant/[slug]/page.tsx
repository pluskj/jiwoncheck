import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  FileText,
} from "lucide-react";
import {
  getAllGrants,
  getGrantBySlug,
  getRelatedGrants,
  getDdayInfo,
  SITE_URL,
} from "@/lib/grants";
import { EligibilityChecker } from "@/components/EligibilityChecker";
import { GrantCard } from "@/components/GrantCard";
import { AdSlot } from "@/components/AdSlot";
import { AlertSignup } from "@/components/AlertSignup";

export function generateStaticParams() {
  return getAllGrants().map((grant) => ({ slug: grant.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const grant = getGrantBySlug(slug);
  if (!grant) return {};

  const title = `${grant.title} 자격요건·신청방법 3줄 요약 (${grant.regionLabel} ${grant.categoryLabel})`;
  const description = `${grant.maxAmountLabel} · ${grant.targetSummary}. 로그인 없이 O/X 자격 자가진단으로 신청 가능 여부를 바로 확인하세요.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/grant/${grant.slug}/`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/grant/${grant.slug}/`,
      type: "article",
    },
  };
}

export default async function GrantDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const grant = getGrantBySlug(slug);
  if (!grant) notFound();

  const dday = getDdayInfo(grant);
  const related = getRelatedGrants(grant, 3);

  const faqJsonLd =
    grant.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: grant.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.a,
            },
          })),
        }
      : null;

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "GovernmentService",
    name: grant.title,
    serviceType: grant.categoryLabel,
    provider: {
      "@type": "GovernmentOrganization",
      name: grant.organization,
    },
    areaServed: grant.regionLabel,
    description: grant.benefitSummary,
    url: `${SITE_URL}/grant/${grant.slug}/`,
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 space-y-8">
      {/* Structured Data for SEO & AI Citations (GEO) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
          <ArrowLeft className="h-3.5 w-3.5" />
          홈
        </Link>
        <span>/</span>
        <Link href={`/region/${grant.regionSlug}/`} className="hover:text-blue-600">
          {grant.regionLabel} 지원금
        </Link>
        <span>/</span>
        <Link href={`/category/${grant.categorySlug}/`} className="hover:text-blue-600">
          {grant.categoryLabel}
        </Link>
      </nav>

      {/* Header Card */}
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              dday.urgent
                ? "bg-amber-100 text-amber-800"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {dday.label}
          </span>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {grant.regionLabel}
          </span>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {grant.categoryLabel}
          </span>
          <span className="ml-auto text-xs text-slate-400">출처: {grant.source}</span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
          {grant.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-slate-400" />
            {grant.organization}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            {grant.deadlineText}
          </span>
        </div>

        <div className="mt-6 rounded-2xl bg-blue-50/80 p-5 border border-blue-100">
          <div className="text-xs font-semibold text-blue-700">최대 지원 혜택</div>
          <div className="mt-1 text-xl font-extrabold text-blue-900 sm:text-2xl">
            {grant.maxAmountLabel}
          </div>
        </div>

        {/* 3-Line Summary */}
        <div className="mt-6 space-y-2.5">
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-blue-600" />
            핵심 3줄 요약
          </div>
          <ul className="space-y-2">
            {grant.summary3Lines.map((line, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-800"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Interactive Eligibility Checker */}
      <EligibilityChecker
        title={grant.title}
        checklist={grant.checklist}
        officialUrl={grant.officialUrl}
      />

      <AdSlot slotName="grant-detail-mid" />

      {/* Detailed Info Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <FileText className="h-5 w-5 text-blue-600" />
          공고 상세 정보 및 신청 방법
        </h2>
        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          <div className="grid gap-1 py-3.5 sm:grid-cols-4">
            <dt className="font-semibold text-slate-500">지원 대상</dt>
            <dd className="text-slate-800 sm:col-span-3">{grant.targetSummary}</dd>
          </div>
          <div className="grid gap-1 py-3.5 sm:grid-cols-4">
            <dt className="font-semibold text-slate-500">지원 내용</dt>
            <dd className="text-slate-800 sm:col-span-3">{grant.benefitSummary}</dd>
          </div>
          {grant.criteriaSummary && (
            <div className="grid gap-1 py-3.5 sm:grid-cols-4">
              <dt className="font-semibold text-slate-500">선정 기준</dt>
              <dd className="text-slate-800 sm:col-span-3">{grant.criteriaSummary}</dd>
            </div>
          )}
          <div className="grid gap-1 py-3.5 sm:grid-cols-4">
            <dt className="font-semibold text-slate-500">신청 방법</dt>
            <dd className="text-slate-800 sm:col-span-3">{grant.applyMethod}</dd>
          </div>
          <div className="grid gap-1 py-3.5 sm:grid-cols-4">
            <dt className="font-semibold text-slate-500">신청 기간</dt>
            <dd className="text-slate-800 sm:col-span-3">{grant.deadlineText}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={grant.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700"
          >
            공식 공고문 확인 및 신청하기
            <ExternalLink className="h-4 w-4" />
          </a>
          <Link
            href={`/category/${grant.categorySlug}/`}
            className="inline-flex items-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {grant.categoryLabel} 지원금 더 보기
          </Link>
        </div>
      </section>

      {/* FAQ Section */}
      {grant.faqs.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">자주 묻는 질문 (FAQ)</h2>
          <div className="mt-4 space-y-4">
            {grant.faqs.map((faq, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 p-4">
                <h3 className="text-sm font-bold text-slate-900">Q. {faq.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  A. {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Grants */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">함께 확인하면 좋은 지원금</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <GrantCard key={item.id} grant={item} />
            ))}
          </div>
        </section>
      )}

      <AlertSignup />
    </article>
  );
}
