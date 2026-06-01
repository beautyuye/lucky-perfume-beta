import { ArrowLeft } from "lucide-react";
import EmptyState from "../components/EmptyState";
import ResultCard from "../components/ResultCard";
import { familyLabel } from "../data/scentFamilies";
import { generateWeeklyReview } from "../logic/weeklyReviewGenerator";
import type { DailyResult, ScentFamilyKey } from "../types";

interface WeeklyReviewPageProps {
  results: DailyResult[];
  onCreate: () => void;
  onBack: () => void;
}

export default function WeeklyReviewPage({ results, onCreate, onBack }: WeeklyReviewPageProps) {
  const review = generateWeeklyReview(results);

  if (!review) {
    return (
      <div className="px-5 py-8">
        <button className="mb-6 flex h-10 w-10 items-center justify-center rounded-md bg-white text-stone-700" onClick={onBack}>
          <ArrowLeft size={18} />
        </button>
        <EmptyState
          title="还需要多一点气味线索。"
          description={`当前有 ${results.length} 条记录，累计 3 条及以上后，就能生成本周气味回顾。`}
          actionLabel="继续记录"
          onAction={onCreate}
        />
      </div>
    );
  }

  return (
    <div className="px-5 pb-8 pt-5">
      <button className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-stone-700" onClick={onBack}>
        <ArrowLeft size={18} />
      </button>
      <section className="mt-6 rounded-lg bg-stone-950 p-6 text-white shadow-soft">
        <p className="text-xs tracking-[0.18em] text-white/45">{review.startDate.replace(/-/g, ".")} - {review.endDate.replace(/-/g, ".")}</p>
        <p className="mt-8 text-sm text-white/60">这一周，你是什么味道？</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight">{review.weeklyKeyword}</h1>
        <p className="mt-5 text-sm leading-7 text-white/70">{review.summaryText}</p>
      </section>

      <div className="mt-5 space-y-4">
        <ResultCard title="本周主气味">
          <p className="text-sm">{review.topFamilies.map((family) => familyLabel(family as ScentFamilyKey)).join("、")}</p>
        </ResultCard>
        <ResultCard title="本周高频情绪">
          <p className="text-sm">{review.topEmotions.join("、")}</p>
        </ResultCard>
        <ResultCard title="本周高频场景">
          <p className="text-sm">{review.topScenes.join("、")}</p>
        </ResultCard>
        <ResultCard title="下周建议">
          <p className="text-sm leading-7">{review.nextWeekScentAdvice}</p>
          <p className="mt-3 text-sm leading-7 text-stone-500">{review.nextWeekAction}</p>
        </ResultCard>
      </div>
    </div>
  );
}
