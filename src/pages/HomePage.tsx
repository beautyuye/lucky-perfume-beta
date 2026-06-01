import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import type { RouteName } from "../app/routes";
import MoodImage from "../components/MoodImage";
import { familyLabel } from "../data/scentFamilies";
import { generateWeeklyReview } from "../logic/weeklyReviewGenerator";
import type { DailyResult } from "../types";

interface HomePageProps {
  today: string;
  results: DailyResult[];
  ownedPerfumesCount: number;
  wardrobeOnboarded: boolean;
  navigate: (route: RouteName) => void;
}

export default function HomePage({ today, results, ownedPerfumesCount, wardrobeOnboarded, navigate }: HomePageProps) {
  const last = results[0];
  const weekly = generateWeeklyReview(results);
  const readable = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date(`${today}T00:00:00`));

  return (
    <div className="px-5 pb-8 pt-8">
      <div className="mb-4 rounded-lg border border-stone-200 bg-white/70 p-3">
        <p className="text-xs leading-5 text-stone-500">气味月历 Beta 版：当前推荐基于本地数据和规则生成，仅作生活方式参考。</p>
      </div>
      <p className="text-sm text-stone-500">今天是 {readable}</p>
      {!wardrobeOnboarded && (
        <section className="mb-5 rounded-lg bg-stone-950 p-5 text-white shadow-soft">
          <p className="text-xs tracking-[0.18em] text-white/45">首次使用</p>
          <h1 className="mt-3 font-serif text-2xl leading-tight">先添加你已有的香水</h1>
          <p className="mt-3 text-sm leading-6 text-white/65">系统会从你的香水里，帮你选出今天最适合的一支。</p>
          <button className="mt-4 rounded-md bg-white px-4 py-3 text-sm font-medium text-stone-950" onClick={() => navigate("library")}>
            去添加我的香水库
          </button>
        </section>
      )}
      <section className="mt-5 rounded-lg bg-white p-5 shadow-soft">
        <MoodImage id={last?.moodImageUrl ?? "mood-clean-tea-rain"} label="今天的你，闻起来像什么？" className="h-52" />
        <p className="mt-5 text-sm leading-6 text-stone-500">用一种气味，记录今天的情绪、场景和自己。</p>
        <button
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-stone-950 px-5 py-4 text-base font-medium text-white"
          onClick={() => navigate("input")}
        >
          <Sparkles size={18} />
          {ownedPerfumesCount ? "从我的香水里选今天这支" : "生成今日香气故事"}
        </button>
      </section>

      {last ? (
        <button className="mt-5 w-full rounded-lg border border-stone-200 bg-white/85 p-4 text-left" onClick={() => navigate("records")}>
          <p className="text-xs text-stone-400">上一次记录</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <p className="font-serif text-xl leading-tight text-stone-950">{last.title}</p>
              <p className="mt-2 text-sm text-stone-500">{last.scentName} | {last.colorName} | {familyLabel(last.mainFamily)}</p>
            </div>
            <ArrowRight className="shrink-0 text-stone-400" size={18} />
          </div>
        </button>
      ) : (
        <div className="mt-5 rounded-lg border border-dashed border-stone-300 bg-white/50 p-4">
          <p className="font-serif text-lg text-stone-900">还没有气味记录</p>
          <p className="mt-1 text-sm leading-6 text-stone-500">今天可以是第一条。</p>
        </div>
      )}

      {weekly && (
        <button className="mt-4 flex w-full items-center gap-3 rounded-lg bg-[#e9efe2] p-4 text-left" onClick={() => navigate("weekly")}>
          <CalendarDays className="text-stone-600" size={20} />
          <div>
            <p className="text-sm font-medium text-stone-900">本周气味变化：{weekly.weeklyKeyword}</p>
            <p className="mt-1 text-xs text-stone-500">查看这一周，你是什么味道。</p>
          </div>
        </button>
      )}
    </div>
  );
}
