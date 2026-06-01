import { CalendarDays, Sparkles } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { familyLabel } from "../data/scentFamilies";
import { getDailyChoices, getWishlist } from "../logic/storage";
import type { DailyResult, ScentFamilyKey } from "../types";

interface RecordsPageProps {
  results: DailyResult[];
  onOpen: (result: DailyResult) => void;
  onCreate: () => void;
  onWeekly: () => void;
}

const dots: Record<ScentFamilyKey, string> = {
  clean: "bg-[#9fb7b1]",
  calm: "bg-[#c5a47d]",
  bright: "bg-[#e5bd45]",
  deep: "bg-[#526b63]",
  soft: "bg-[#d7a8a4]",
};

export default function RecordsPage({ results, onOpen, onCreate, onWeekly }: RecordsPageProps) {
  const days = Array.from({ length: 30 }, (_, index) => index + 1);
  const byDay = new Map(results.map((item) => [Number(item.date.slice(8, 10)), item]));
  const choices = getDailyChoices();
  const wishlist = getWishlist();

  return (
    <div className="px-5 pb-8 pt-8">
      <header>
        <p className="text-sm tracking-[0.16em] text-stone-400">记录</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight text-stone-950">这个月，你留下了 {results.length} 个气味故事</h1>
      </header>

      <button className="mt-5 flex w-full items-center gap-3 rounded-lg bg-stone-950 p-4 text-left text-white" onClick={results.length >= 3 ? onWeekly : onCreate}>
        {results.length >= 3 ? <CalendarDays size={20} /> : <Sparkles size={20} />}
        <div>
          <p className="text-sm font-medium">{results.length >= 3 ? "查看本周气味回顾" : "继续记录，解锁周回顾"}</p>
          <p className="mt-1 text-xs text-white/65">累计 3 条记录后，会生成一张本周气味报告。</p>
        </div>
      </button>

      <section className="mt-5 rounded-lg bg-white p-4 shadow-sm">
        <div className="grid grid-cols-7 gap-2 text-center text-xs text-stone-400">
          {["一", "二", "三", "四", "五", "六", "日"].map((day) => <span key={day}>{day}</span>)}
        </div>
        <div className="mt-3 grid grid-cols-7 gap-2">
          {days.map((day) => {
            const record = byDay.get(day);
            return (
              <button
                key={day}
                className="relative flex aspect-square items-center justify-center rounded-md bg-[#f7f2e9] text-sm text-stone-600 disabled:opacity-45"
                disabled={!record}
                onClick={() => record && onOpen(record)}
              >
                {day}
                {record && <span className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${dots[record.mainFamily]}`} />}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-2xl text-stone-950">最近记录</h2>
        {!results.length ? (
          <div className="mt-4">
            <EmptyState title="你还没有留下任何气味故事。" description="从今天开始，记录一种属于你的味道。" actionLabel="生成今日香气故事" onAction={onCreate} />
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {results.map((result) => {
              const choice = choices.find((item) => item.date === result.date && ["use_owned", "life_alternative", "no_perfume"].includes(item.action));
              const wished = wishlist.some((item) => item.date === result.date);
              return (
                <button key={result.date} className="w-full rounded-lg border border-stone-200 bg-white p-4 text-left" onClick={() => onOpen(result)}>
                  <p className="text-xs text-stone-400">{Number(result.date.slice(5, 7))} 月 {Number(result.date.slice(8, 10))} 日</p>
                  <p className="mt-2 font-serif text-xl leading-tight text-stone-950">{result.title}</p>
                  <p className="mt-2 text-sm text-stone-500">{result.colorName} | {result.scentName}</p>
                  <p className="mt-1 text-xs text-stone-500">今日选择：{choice?.action === "use_owned" ? "来自我的香水库" : choice ? "生活气味" : "未选择"}</p>
                  <p className="mt-1 text-xs text-stone-500">状态：{result.input.emotion} / {result.input.scene} / {result.input.desiredVibe}</p>
                  <p className="mt-1 text-xs text-stone-400">{familyLabel(result.mainFamily)}{wished ? " · 已加入想试" : ""}</p>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
