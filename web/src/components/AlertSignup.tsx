"use client";

import { useState } from "react";
import { BellRing, CheckCircle2 } from "lucide-react";

export function AlertSignup() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section className="rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <BellRing className="h-3.5 w-3.5" />
            매주 월요일 오전 무료 발송
          </span>
          <h2 className="mt-2.5 text-xl font-bold sm:text-2xl">
            마감 임박·신규 지원금 놓치지 마세요
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            보조금24·기업마당 신규 공고 중 핵심 지원금만 3줄 요약해 이메일로 보내드립니다.
          </p>
        </div>

        <div className="w-full max-w-md">
          {submitted ? (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/20 p-4 text-sm font-semibold text-emerald-200 border border-emerald-400/30">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <span>알림 신청이 접수되었습니다! 다음 주부터 핵심 공고를 보내드릴게요.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="이메일 주소 입력"
                className="flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500 shrink-0"
              >
                무료 알림 받기
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
