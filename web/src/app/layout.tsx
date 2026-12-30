import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { SITE_URL, CATEGORY_LIST, CURRENT_YEAR } from "@/lib/grants";
import { FamilyBar } from "@/components/FamilyBar";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `지원금체크 — ${CURRENT_YEAR} 정부지원금·보조금 자격 자가진단 & 3줄 요약`,
    template: "%s | 지원금체크",
  },
  description: `로그인 없이 30초 만에 내가 받을 수 있는 ${CURRENT_YEAR} 정부지원금·소상공인·청년·창업 보조금을 확인하세요. 보조금24·기업마당 공식 데이터 기반 매일 자동 업데이트.`,
  keywords: [
    "정부지원금",
    "보조금24",
    "소상공인 지원금",
    "청년 지원금",
    "창업 지원사업",
    "지원금 자격 진단",
    `${CURRENT_YEAR} 정부지원사업`,
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "지원금체크",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "지원금체크" }],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || [
      "2XiZVIMaTlvqy2yl8ekmTR9_Ja0qOdhzS90-oYXXeqA",
      "HEbJg7LwQrgBLilapBE8Cu_lrhU4hK3doo69BU7j-1Q",
    ],
    other: {
      "naver-site-verification":
        process.env.NEXT_PUBLIC_NAVER_VERIFICATION ||
        "7514ad82aa6e41f8f0178b1d9f7041888a017369",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseId =
    process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-5710532873615835";

  return (
    <html lang="ko">
      <head>
        {adsenseId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold tracking-tight text-slate-900"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="text-lg">지원금체크</span>
              <span className="hidden rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 sm:inline-block">
                {CURRENT_YEAR}
              </span>
            </Link>

            <nav className="flex items-center gap-1 sm:gap-2 text-sm font-medium text-slate-600">
              {CATEGORY_LIST.slice(0, 4).map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}/`}
                  className="rounded-md px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-blue-700"
                >
                  {cat.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <FamilyBar current="jiwon" />

        <footer className="mt-16 border-t border-slate-200 bg-white py-10 text-sm text-slate-500">
          <div className="mx-auto max-w-5xl px-4 space-y-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                <span>지원금체크 (JiwonCheck)</span>
              </div>
              <div className="flex flex-wrap gap-4 text-xs">
                <Link href="/region/seoul/" className="hover:text-slate-900">
                  서울 지원금
                </Link>
                <Link href="/region/gyeonggi/" className="hover:text-slate-900">
                  경기 지원금
                </Link>
                <Link href="/region/busan/" className="hover:text-slate-900">
                  부산 지원금
                </Link>
                <Link href="/about/" className="hover:text-slate-900">
                  서비스 소개
                </Link>
                <Link href="/privacy/" className="hover:text-slate-900">
                  개인정보처리방침
                </Link>
                <Link href="/sitemap.xml" className="hover:text-slate-900">
                  사이트맵
                </Link>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              본 서비스는 공공데이터포털(행정안전부 보조금24) 및 중소벤처기업부 기업마당(Bizinfo)
              공개 데이터를 기반으로 자동 요약·정리된 참고 정보를 제공합니다. 최종 지원 자격 및
              신청 조건은 반드시 각 소관기관의 공식 공고문을 확인하시기 바랍니다.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
