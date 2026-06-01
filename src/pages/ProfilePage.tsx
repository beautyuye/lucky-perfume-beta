import { CalendarDays, Heart, Library, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import type { RouteName } from "../app/routes";
import OptionCard from "../components/OptionCard";
import ResultCard from "../components/ResultCard";
import { scentAvoidanceOptions, scentPreferenceOptions } from "../data/options";
import { familyLabel } from "../data/scentFamilies";
import { clearAllData, getDailyChoices, getOwnedPerfumes, getScentGaps, getTodayChoice, getWishlist, saveProfile, setWardrobeOnboarded } from "../logic/storage";
import type { DailyResult, UserProfile } from "../types";

interface ProfilePageProps {
  profile?: UserProfile;
  today: string;
  results: DailyResult[];
  navigate: (route: RouteName) => void;
  onSaved: () => void;
}

const toggle = (items: string[], item: string) => (items.includes(item) ? items.filter((current) => current !== item) : [...items, item]);

export default function ProfilePage({ profile, today, results, navigate, onSaved }: ProfilePageProps) {
  const ownedPerfumes = getOwnedPerfumes();
  const wishlist = getWishlist();
  const gaps = getScentGaps();
  const todayChoice = getTodayChoice(today);
  const choices = getDailyChoices();
  const topFamily = results.length
    ? Object.entries(results.reduce<Record<string, number>>((acc, item) => ({ ...acc, [item.mainFamily]: (acc[item.mainFamily] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])[0]?.[0]
    : undefined;

  const [draft, setDraft] = useState<UserProfile>(
    profile ?? {
      nickname: "",
      city: "",
      mbti: "",
      wuxing: "",
      scentPreferences: [],
      scentAvoidances: [],
      sensitiveToScent: false,
      workEnvironment: "办公室",
      onboardingCompleted: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  );
  const [saved, setSaved] = useState(false);

  const update = (field: keyof UserProfile, value: UserProfile[keyof UserProfile]) => {
    setDraft((current) => ({ ...current, [field]: value, updatedAt: new Date().toISOString() }));
    setSaved(false);
  };

  return (
    <div className="px-5 pb-8 pt-8">
      <p className="text-sm tracking-[0.18em] text-stone-400">我的</p>
      <h1 className="mt-2 font-serif text-3xl leading-tight text-stone-950">这个产品正在越来越理解你。</h1>

      <div className="mt-6 space-y-4">
        <ResultCard title="我的气味档案">
          <p className="text-sm leading-6 text-stone-600">你偏好的气味：{draft.scentPreferences.length ? draft.scentPreferences.join("、") : "还没有选择"}</p>
          <p className="mt-2 text-sm leading-6 text-stone-600">你避雷的气味：{draft.scentAvoidances.length ? draft.scentAvoidances.join("、") : "还没有选择"}</p>
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-medium text-stone-900">编辑档案</summary>
            <div className="mt-4 space-y-4">
              <section>
                <p className="text-sm font-medium text-stone-900">香味偏好</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {scentPreferenceOptions.map((option) => (
                    <OptionCard key={option} label={option} selected={draft.scentPreferences.includes(option)} onClick={() => update("scentPreferences", toggle(draft.scentPreferences, option))} />
                  ))}
                </div>
              </section>
              <section>
                <p className="text-sm font-medium text-stone-900">香味避雷</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {scentAvoidanceOptions.map((option) => (
                    <OptionCard key={option} label={option} selected={draft.scentAvoidances.includes(option)} onClick={() => update("scentAvoidances", toggle(draft.scentAvoidances, option))} />
                  ))}
                </div>
              </section>
              <button
                className="w-full rounded-md bg-stone-950 px-5 py-3 text-white"
                onClick={() => {
                  saveProfile({ ...draft, onboardingCompleted: true, updatedAt: new Date().toISOString() });
                  setSaved(true);
                  onSaved();
                }}
              >
                {saved ? "已保存" : "保存档案"}
              </button>
            </div>
          </details>
        </ResultCard>

        <button className="flex w-full items-center justify-between rounded-lg bg-white p-5 text-left shadow-sm" onClick={() => navigate("library")}>
          <div>
            <p className="text-sm text-stone-400">我的香水库</p>
            <p className="mt-1 font-serif text-2xl text-stone-950">你已添加 {ownedPerfumes.length} 支香水</p>
          </div>
          <Library size={20} className="text-stone-500" />
        </button>

        <button className="flex w-full items-center justify-between rounded-lg bg-white p-5 text-left shadow-sm" onClick={() => navigate("input")}>
          <div>
            <p className="text-sm text-stone-400">今日已选择</p>
            <p className="mt-1 font-serif text-xl text-stone-950">
              {todayChoice?.action === "use_owned" ? "今天已选择一支已有香" : todayChoice?.action === "life_alternative" || todayChoice?.action === "no_perfume" ? "今天选择生活气味" : "今天还没有选择香气"}
            </p>
          </div>
          <CalendarDays size={20} className="text-stone-500" />
        </button>

        <ResultCard title="想试清单">
          <div className="flex items-center justify-between">
            <p className="font-serif text-2xl text-stone-950">你想试 {wishlist.length} 款香</p>
            <Heart size={20} className="text-stone-500" />
          </div>
          {wishlist.length > 0 && (
            <div className="mt-3 space-y-2">
              {wishlist.slice(0, 3).map((item) => (
                <p key={`${item.perfumeId}-${item.createdAt}`} className="text-sm leading-6 text-stone-600">{item.scentNickname ?? item.perfumeId}：{item.reason}</p>
              ))}
            </div>
          )}
        </ResultCard>

        <ResultCard title="我的气味洞察">
          <p className="text-sm leading-7">最近记录里，你最常需要的是：{topFamily ? familyLabel(topFamily as DailyResult["mainFamily"]) : "还需要更多记录"}</p>
          <p className="mt-2 text-sm leading-7 text-stone-500">你已经做过 {choices.length} 次选择，产品会根据这些选择逐渐理解你的使用习惯。</p>
        </ResultCard>

        {gaps.length > 0 && (
          <ResultCard title="气味缺口">
            <p className="text-sm leading-7">你最近多次需要“{familyLabel(gaps[0].family)}”，但香水库里还没有这一类。可以先用已有相近香替代，未来再决定是否想试。</p>
          </ResultCard>
        )}

        <ResultCard title="设置">
          <div className="grid gap-2">
            <button className="flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-5 py-3 text-stone-700" onClick={() => { setWardrobeOnboarded(false); saveProfile({ ...draft, onboardingCompleted: false, updatedAt: new Date().toISOString() }); onSaved(); }}>
              <RotateCcw size={17} />
              重置首次引导
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-md border border-red-200 bg-white/80 px-5 py-3 text-red-700"
              onClick={() => {
                if (window.confirm("确定清除本地档案和所有历史记录吗？")) {
                  clearAllData();
                  onSaved();
                }
              }}
            >
              <Trash2 size={17} />
              清除本地数据
            </button>
          </div>
        </ResultCard>
      </div>
    </div>
  );
}
