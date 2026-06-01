import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import OptionCard from "../components/OptionCard";
import { bodyStatusOptions, desiredVibeOptions, emotionOptions, outfitOptions, sceneOptions } from "../data/options";
import type { DailyInput } from "../types";

interface DailyInputPageProps {
  today: string;
  initialInput?: DailyInput;
  onGenerate: (input: DailyInput) => void;
  onCancel: () => void;
}

const steps = [
  { title: "今天你的身体感觉更像哪一种？", key: "bodyStatus", options: bodyStatusOptions },
  { title: "今天你的情绪底色是什么？", key: "emotion", options: emotionOptions },
  { title: "今天你主要会在哪里？", key: "scene", options: sceneOptions },
  { title: "今天你的穿搭更接近哪种感觉？", key: "outfit", options: outfitOptions },
  { title: "今天你想让别人感受到什么样的你？", key: "desiredVibe", options: desiredVibeOptions },
] as const;

export default function DailyInputPage({ today, initialInput, onGenerate, onCancel }: DailyInputPageProps) {
  const [step, setStep] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [input, setInput] = useState<DailyInput>(
    initialInput ?? {
      date: today,
      bodyStatus: "",
      emotion: "",
      scene: "",
      outfit: "",
      desiredVibe: "",
      eventText: "",
      specialStatus: "无特殊",
    },
  );

  const isStoryStep = step === steps.length;
  const isConfirmStep = step === steps.length + 1;
  const current = steps[step];
  const progress = useMemo(() => Math.min(step + 1, 7), [step]);

  const choose = (key: keyof DailyInput, value: string) => {
    setInput((draft) => ({ ...draft, [key]: value }));
    window.setTimeout(() => setStep((currentStep) => Math.min(currentStep + 1, steps.length)), 300);
  };

  const submit = () => {
    setGenerating(true);
    window.setTimeout(() => onGenerate(input), 500);
  };

  if (generating) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-8 text-center">
        <Loader2 className="animate-spin text-stone-500" size={28} />
        <p className="mt-5 font-serif text-2xl leading-tight text-stone-950">正在把今天的状态，变成一段香气故事……</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col px-5 pb-6 pt-5">
      <header className="flex items-center justify-between">
        <button className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-stone-700" onClick={step === 0 ? onCancel : () => setStep((value) => value - 1)}>
          <ArrowLeft size={18} />
        </button>
        <p className="text-sm text-stone-500">今天的状态 · 第 {progress} 步 / 7</p>
      </header>

      <div className="mt-7 h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full rounded-full bg-stone-950 transition-all" style={{ width: `${(progress / 7) * 100}%` }} />
      </div>

      <section className="mt-8 flex flex-1 flex-col rounded-lg bg-white p-5 shadow-soft">
        {!isStoryStep && !isConfirmStep ? (
          <>
            <h1 className="font-serif text-3xl leading-tight text-stone-950">{current.title}</h1>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {current.options.map((option) => (
                <OptionCard key={option} label={option} selected={input[current.key] === option} onClick={() => choose(current.key, option)} />
              ))}
            </div>
            <button
              className="mt-auto rounded-md bg-stone-950 px-5 py-3 text-white disabled:bg-stone-300"
              disabled={!input[current.key]}
              onClick={() => setStep((value) => Math.min(value + 1, steps.length))}
            >
              下一步
            </button>
          </>
        ) : isStoryStep ? (
          <>
            <h1 className="font-serif text-3xl leading-tight text-stone-950">今天有什么小情节想被记住吗？</h1>
            <textarea
              className="mt-8 min-h-40 rounded-md border border-stone-200 bg-[#fbf8f1] p-4 text-sm leading-6 outline-none focus:border-stone-600"
              placeholder="比如：今天要做一次重要汇报 / 有点烦 / 想安静写方案 / 今天什么都没发生，但我想照顾一下自己"
              value={input.eventText}
              onChange={(event) => setInput((draft) => ({ ...draft, eventText: event.target.value }))}
            />
            <div className="mt-auto grid gap-3 pt-6">
              <button className="rounded-md border border-stone-300 bg-white px-5 py-3 text-stone-700" onClick={() => setStep(steps.length + 1)}>跳过</button>
              <button className="flex items-center justify-center gap-2 rounded-md bg-stone-950 px-5 py-4 text-white" onClick={() => setStep(steps.length + 1)}>
                下一步
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="font-serif text-3xl leading-tight text-stone-950">今天的你，大概是这样</h1>
            <div className="mt-6 space-y-3 text-sm">
              {[
                ["身体状态", input.bodyStatus],
                ["情绪底色", input.emotion],
                ["主要场景", input.scene],
                ["穿搭风格", input.outfit],
                ["想呈现", input.desiredVibe],
                ["今日小情节", input.eventText || "没有特别记录"],
              ].map(([label, value], index) => (
                <button key={label} className="flex w-full items-center justify-between rounded-md bg-[#f7f2e9] px-3 py-3 text-left" onClick={() => setStep(index < 5 ? index : steps.length)}>
                  <span className="text-stone-400">{label}</span>
                  <span className="max-w-[190px] truncate text-stone-900">{value}</span>
                </button>
              ))}
            </div>
            <div className="mt-auto grid gap-3 pt-6">
              <button className="rounded-md border border-stone-300 bg-white px-5 py-3 text-stone-700" onClick={() => setStep(0)}>返回修改</button>
              <button className="flex items-center justify-center gap-2 rounded-md bg-stone-950 px-5 py-4 text-white" onClick={submit}>
                <Sparkles size={18} />
                生成今日香气故事
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
