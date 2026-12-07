"use client";

interface AdSlotProps {
  slotName: string;
  className?: string;
}

export function AdSlot({ slotName, className = "" }: AdSlotProps) {
  const adsenseId =
    process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-5710532873615835";

  if (adsenseId) {
    return (
      <div className={`my-6 overflow-hidden text-center ${className}`}>
        <ins
          className="adsbygoogle block"
          data-ad-client={adsenseId}
          data-ad-slot={slotName}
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
