import { Check, Heart, X } from "lucide-react";
import MoodImage from "./MoodImage";
import type { FeedbackValue, ScentRecommendation } from "../types";

interface RecommendationCardProps {
  item: ScentRecommendation;
  onFeedback: (perfumeId: string, feedback: FeedbackValue) => void;
}

const feedbacks: Array<{ value: FeedbackValue; label: string; icon: typeof Heart }> = [
  { value: "want_to_try", label: "想试", icon: Heart },
  { value: "not_for_me", label: "不适合我", icon: X },
  { value: "owned", label: "已拥有", icon: Check },
];

export default function RecommendationCard({ item, onFeedback }: RecommendationCardProps) {
  return (
    <article className="snap-start rounded-lg border border-stone-200 bg-white p-3 shadow-sm">
      <MoodImage id={item.perfume.moodImageUrl} label={item.perfume.scentNickname} className="h-40" />
      <div className="mt-4">
        <span className="rounded-full bg-stone-950 px-3 py-1 text-xs text-white">{item.label}</span>
        <h3 className="mt-3 font-serif text-2xl leading-tight text-stone-950">{item.perfume.scentNickname}</h3>
        <p className="mt-1 text-sm font-medium text-stone-700">{item.perfume.displayName}</p>
        <p className="mt-3 text-sm leading-6 text-stone-600">{item.perfume.moodDescription}</p>
        <div className="mt-4 rounded-md bg-[#f7f2e9] p-3">
          <p className="text-xs text-stone-400">为什么适合今天</p>
          <p className="mt-1 text-sm leading-6 text-stone-700">{item.reason}</p>
        </div>
        <p className="mt-3 text-xs leading-5 text-stone-500">适合：{item.perfume.suitableScenes.slice(0, 4).join(" / ")}</p>
        <p className="mt-1 text-xs leading-5 text-stone-500">注意：{item.perfume.avoidFor.join(" / ")}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {feedbacks.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              className="flex min-h-10 items-center justify-center gap-1 rounded-md border border-stone-200 bg-white text-xs text-stone-700"
              onClick={() => onFeedback(item.perfume.id, value)}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
