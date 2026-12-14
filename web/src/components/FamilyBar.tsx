const FAMILY_SITES = [
  { key: "play", name: "Game Collection", desc: "프리셀·스파이더·쥬얼리2·스도쿠", href: "https://play.mpluskj.com/" },
  { key: "timer", name: "타이머체크", desc: "뽀모도로·스톱워치·헬스 타이머", href: "https://timer.mpluskj.com/" },
  { key: "test", name: "테스트체크", desc: "MBTI·감정진단·성향 테스트", href: "https://test.mpluskj.com/" },
  { key: "pick", name: "픽체크", desc: "룰렛·사다리타기·팀 나누기", href: "https://pick.mpluskj.com/" },
  { key: "jiwon", name: "지원금체크", desc: "정부지원금·보조금 자가진단", href: "https://jiwon.mpluskj.com/" },
  { key: "money", name: "금리체크", desc: "예적금·대출 금리 & 이자 계산", href: "https://money.mpluskj.com/" },
  { key: "house", name: "부동산체크", desc: "청약가점·전세안전·취득세·복비", href: "https://house.mpluskj.com/" },
  { key: "tax", name: "세금체크", desc: "연봉 실수령액·프리랜서 3.3%", href: "https://tax.mpluskj.com/" },
  { key: "car", name: "자동차체크", desc: "차량 취등록세·할부·자동차세", href: "https://car.mpluskj.com/" },
  { key: "biz", name: "사장님체크", desc: "주휴수당·부가세·셀러 마진", href: "https://biz.mpluskj.com/" },
];

export function FamilyBar({ current }: { current: string }) {
  const others = FAMILY_SITES.filter((s) => s.key !== current);

  return (
    <section className="mx-auto mt-12 max-w-5xl px-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            함께 쓰면 좋은 무료 생활금융 계산기
          </h2>
          <span className="text-[11px] font-medium text-slate-400">
            로그인 없이 100% 무료
          </span>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {others.map((site) => (
            <a
              key={site.key}
              href={site.href}
              className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                {site.name} ↗
              </div>
              <div className="mt-1 text-[11px] leading-snug text-slate-500">
                {site.desc}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
