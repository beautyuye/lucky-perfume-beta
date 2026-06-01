import { familyLabel } from "../data/scentFamilies";
import type { DailyResult } from "../types";

export default function ShareCard({ result }: { result: DailyResult }) {
  return (
    <section className="rounded-lg border border-stone-200 bg-[#f9f7f0] p-6 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.22em] text-stone-400">气味月历</p>
          <h2 className="mt-3 font-serif text-2xl leading-tight text-stone-950">{result.title}</h2>
        </div>
        <div className="rounded-md border border-stone-200 bg-white/80 px-3 py-2 text-center">
          <p className="text-xs text-stone-400">{result.date.slice(5).replace("-", ".")}</p>
          <p className="text-sm text-stone-800">{familyLabel(result.mainFamily)}</p>
        </div>
      </div>
      <div className="mt-8 rounded-md bg-white/70 p-5">
        <p className="font-serif text-lg text-stone-900">{result.colorName}</p>
        <p className="mt-2 text-sm leading-6 text-stone-600">{result.colorDescription}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {result.scentKeywords.map((keyword) => (
            <span key={keyword} className="rounded-full bg-stone-900 px-3 py-1 text-xs text-white">
              {keyword}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-6 text-sm leading-7 text-stone-700">{result.storyText}</p>
      <p className="mt-5 border-t border-stone-200 pt-5 text-sm text-stone-500">今日小行动：{result.actionText}</p>
    </section>
  );
}
