"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

// AdSense에서 발급받은 반응형 광고 단위 ID (mpluskj_web_responsive)
const DEFAULT_AD_SLOT = "6732414246";

interface AdSlotProps {
  slotName: string;
  className?: string;
}

export function AdSlot({ slotName, className = "" }: AdSlotProps) {
  const adsenseId =
    process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-5710532873615835";
  const adSlot = /^\d+$/.test(slotName) ? slotName : DEFAULT_AD_SLOT;
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!adsenseId || pushedRef.current) return;
    const ins = insRef.current;
    if (!ins || ins.getAttribute("data-adsbygoogle-status")) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense 스크립트가 아직 로드되지 않았거나 차단된 경우 무시
    }
  }, [adSlot, adsenseId]);

  if (adsenseId) {
    return (
      <div className={`my-6 overflow-hidden text-center ${className}`}>
        <ins
          ref={insRef}
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={adsenseId}
          data-ad-slot={adSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`my-6 flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100/70 px-4 py-5 text-xs text-slate-400 ${className}`}
    >
      광고 수익화 슬롯 ({slotName}) — .env에 NEXT_PUBLIC_ADSENSE_ID 입력 시 자동 활성화
    </div>
  );
}
