import { ArrowLeft, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import OptionCard from "../components/OptionCard";
import MoodImage from "../components/MoodImage";
import { perfumes } from "../data/perfumes";
import { scentAvoidanceOptions, scentPreferenceOptions } from "../data/options";
import { addOwnedPerfume, catalogPerfumeToOwned, customOwnedPerfume, saveProfile, setWardrobeOnboarded } from "../logic/storage";
import type { ScentFamilyKey, UserProfile } from "../types";

interface OnboardingPageProps {
  onDone: () => void;
}

const typeOptions: Array<{ label: string; family: ScentFamilyKey }> = [
  { label: "我的茶香", family: "deep" },
  { label: "我的木质香", family: "calm" },
  { label: "我的皂感香", family: "clean" },
  { label: "我的柑橘香", family: "bright" },
  { label: "我的白麝香", family: "clean" },
  { label: "我的玫瑰香", family: "soft" },
  { label: "我的奶香", family: "calm" },
  { label: "我也说不清", family: "clean" },
];

export default function OnboardingPage({ onDone }: OnboardingPageProps) {
  const [step, setStep] = useState(0);
  const [preferences, setPreferences] = useState<string[]>([]);
  const [avoidances, setAvoidances] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"choices" | "search" | "type" | "manual">("choices");
  const [manualName, setManualName] = useState("");
  const [addedIds, setAddedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return perfumes.slice(0, 6);
    return perfumes.filter((perfume) => `${perfume.brand} ${perfume.name} ${perfume.chineseName ?? ""} ${perfume.scentNickname}`.toLowerCase().includes(term));
  }, [query]);

  const toggle = (items: string[], item: string) => (items.includes(item) ? items.filter((current) => current !== item) : [...items, item]);

  const finish = () => {
    const now = new Date().toISOString();
    const profile: UserProfile = {
      scentPreferences: preferences,
      scentAvoidances: avoidances,
      onboardingCompleted: true,
      createdAt: now,
      updatedAt: now,
    };
    saveProfile(profile);
    setWardrobeOnboarded(true);
    onDone();
  };

  const addCatalog = (id: string) => {
    const owned = catalogPerfumeToOwned(id);
    if (owned) addOwnedPerfume(owned);
    setAddedIds((items) => (items.includes(id) ? items : [...items, id]));
  };

  const addManual = () => {
    if (!manualName.trim()) return;
    addOwnedPerfume({ ...customOwnedPerfume("clean", manualName.trim()), source: "custom" });
    setManualName("");
    finish();
  };

  return (
    <div className="min-h-screen px-5 pb-8 pt-8">
      {step > 0 && (
        <button className="mb-5 flex h-10 w-10 items-center justify-center rounded-md bg-white text-stone-700" onClick={() => setStep((value) => value - 1)}>
          <ArrowLeft size={18} />
        </button>
      )}

      {step === 0 && (
        <section className="flex min-h-[78vh] flex-col justify-center">
          <MoodImage id="mood-clean-tea-rain" label="欢迎来到气味月历" className="h-64" />
          <h1 className="mt-8 font-serif text-4xl leading-tight text-stone-950">欢迎来到气味月历</h1>
          <p className="mt-4 text-sm leading-7 text-stone-600">先用 1 分钟建立你的气味档案。之后每天，我们会从你已有的香水里，帮你选出最适合今天状态的一支。</p>
          <button className="mt-8 flex items-center justify-center gap-2 rounded-md bg-stone-950 px-5 py-4 text-white" onClick={() => setStep(1)}>
            <Sparkles size={18} />
            开始建立气味档案
          </button>
          <button className="mt-3 rounded-md bg-white px-5 py-3 text-sm text-stone-600" onClick={finish}>先跳过</button>
        </section>
      )}

      {step === 1 && (
        <section>
          <p className="text-sm text-stone-400">1 / 3</p>
          <h1 className="mt-3 font-serif text-3xl text-stone-950">你通常喜欢哪些味道？</h1>
          <div className="mt-6 grid grid-cols-2 gap-2">
            {scentPreferenceOptions.map((option) => (
              <OptionCard key={option} label={option} selected={preferences.includes(option)} onClick={() => setPreferences(toggle(preferences, option))} />
            ))}
          </div>
          <button className="mt-8 w-full rounded-md bg-stone-950 px-5 py-4 text-white" onClick={() => setStep(2)}>下一步</button>
        </section>
      )}

      {step === 2 && (
        <section>
          <p className="text-sm text-stone-400">2 / 3</p>
          <h1 className="mt-3 font-serif text-3xl text-stone-950">哪些味道你通常不太喜欢？</h1>
          <div className="mt-6 grid grid-cols-2 gap-2">
            {scentAvoidanceOptions.map((option) => (
              <OptionCard key={option} label={option} selected={avoidances.includes(option)} onClick={() => setAvoidances(toggle(avoidances, option))} />
            ))}
          </div>
          <button className="mt-8 w-full rounded-md bg-stone-950 px-5 py-4 text-white" onClick={() => setStep(3)}>下一步</button>
        </section>
      )}

      {step === 3 && (
        <section>
          <p className="text-sm text-stone-400">3 / 3</p>
          <h1 className="mt-3 font-serif text-3xl text-stone-950">你现在有哪些香水？</h1>
          <p className="mt-3 text-sm leading-6 text-stone-500">添加后，我们会优先从你已有的香水里，为你选择今天最适合的一支。</p>

          {mode === "choices" && (
            <div className="mt-6 grid gap-3">
              <button className="rounded-md bg-stone-950 px-4 py-3 text-left text-sm text-white" onClick={() => setMode("search")}>搜索添加</button>
              <button className="rounded-md bg-white px-4 py-3 text-left text-sm text-stone-800" onClick={() => setMode("search")}>按品牌添加</button>
              <button className="rounded-md bg-white px-4 py-3 text-left text-sm text-stone-800" onClick={() => setMode("type")}>不记得名字，按气味类型添加</button>
              <button className="rounded-md bg-white/60 px-4 py-3 text-left text-sm text-stone-500" onClick={finish}>暂时没有 / 先跳过</button>
            </div>
          )}

          {mode === "search" && (
            <div className="mt-6">
              <label className="flex items-center gap-2 rounded-md bg-white px-3 py-3">
                <Search size={17} className="text-stone-400" />
                <input className="w-full bg-transparent text-sm outline-none" placeholder="输入品牌或香水名，例如：祖马龙、檀道、绿茶、Blanche" value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
              <div className="mt-4 space-y-3">
                {filtered.length ? filtered.map((perfume) => (
                  <article key={perfume.id} className="flex items-center gap-3 rounded-md bg-white p-3">
                    <MoodImage id={perfume.moodImageUrl} label={perfume.scentNickname} className="h-16 w-16 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-lg text-stone-950">{perfume.scentNickname}</p>
                      <p className="text-xs text-stone-500">{perfume.displayName}</p>
                    </div>
                    <button
                      className="rounded-md bg-stone-950 px-3 py-2 text-xs text-white disabled:bg-stone-300"
                      disabled={addedIds.includes(perfume.id)}
                      onClick={() => addCatalog(perfume.id)}
                    >
                      {addedIds.includes(perfume.id) ? "已添加" : "添加"}
                    </button>
                  </article>
                )) : (
                  <div className="rounded-lg border border-dashed border-stone-300 bg-white/70 p-4">
                    <p className="font-serif text-xl text-stone-950">暂时没有找到这款香水。</p>
                    <div className="mt-4 grid gap-2">
                      <button className="rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={() => setMode("manual")}>手动添加</button>
                      <button className="rounded-md bg-white px-4 py-3 text-sm text-stone-700" onClick={() => setMode("type")}>按气味类型添加</button>
                      <button className="rounded-md bg-white px-4 py-3 text-sm text-stone-700" onClick={() => setQuery("")}>重新搜索</button>
                    </div>
                  </div>
                )}
              </div>
              <button className="mt-5 w-full rounded-md bg-stone-950 px-5 py-4 text-white" onClick={finish}>完成</button>
            </div>
          )}

          {mode === "type" && (
            <div className="mt-6 grid grid-cols-2 gap-2">
              {typeOptions.map((option) => (
                <button key={option.label} className="rounded-md bg-white px-3 py-3 text-left text-sm text-stone-700" onClick={() => { addOwnedPerfume(customOwnedPerfume(option.family, option.label)); finish(); }}>{option.label}</button>
              ))}
            </div>
          )}

          {mode === "manual" && (
            <div className="mt-6 rounded-lg bg-white p-4">
              <label className="text-sm text-stone-500">香水名称，必填</label>
              <input className="mt-2 h-11 w-full rounded-md border border-stone-200 px-3 outline-none" value={manualName} onChange={(event) => setManualName(event.target.value)} placeholder="例如：朋友送的木质香" />
              <button className="mt-4 w-full rounded-md bg-stone-950 px-5 py-3 text-white" onClick={addManual}>保存并完成</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
