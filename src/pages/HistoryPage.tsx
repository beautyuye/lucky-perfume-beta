import EmptyState from "../components/EmptyState";
import { familyLabel } from "../data/scentFamilies";
import type { DailyResult } from "../types";

interface HistoryPageProps {
  results: DailyResult[];
  onOpen: (result: DailyResult) => void;
  onCreate: () => void;
}

export default function HistoryPage({ results, onOpen, onCreate }: HistoryPageProps) {
  if (!results.length) {
    return <EmptyState title="你还没有留下任何气味故事。" description="从今天开始，记录一种属于你的味道。" actionLabel="生成今日香气故事" onAction={onCreate} />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-7">
        <p className="text-sm tracking-[0.18em] text-stone-400">历史记录</p>
        <h1 className="mt-3 font-serif text-4xl text-stone-950">这些日子，被气味轻轻存放。</h1>
      </div>
      <div className="space-y-3">
        {results.map((result) => (
          <button key={result.date} className="w-full rounded-lg border border-stone-200 bg-white/75 p-5 text-left transition hover:bg-white" onClick={() => onOpen(result)}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-stone-400">{result.date.replace(/-/g, ".")}</p>
                <h2 className="mt-2 font-serif text-2xl leading-tight text-stone-900">{result.title}</h2>
              </div>
              <span className="shrink-0 rounded-full bg-stone-900 px-3 py-1 text-xs text-white">{familyLabel(result.mainFamily)}</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-stone-600">
              {result.colorName} | {result.scentKeywords.join("、")}
            </p>
            <p className="mt-2 text-sm text-stone-500">状态：{result.input.emotion} {"->"} {result.scentKeywords[0]}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
