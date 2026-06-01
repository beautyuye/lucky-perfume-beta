import { BookOpen, CalendarDays, Home, Sparkles, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { RouteName } from "./routes";
import DailyInputPage from "../pages/DailyInputPage";
import DailyResultPage from "../pages/DailyResultPage";
import HomePage from "../pages/HomePage";
import OnboardingPage from "../pages/OnboardingPage";
import ProfilePage from "../pages/ProfilePage";
import RecordsPage from "../pages/RecordsPage";
import ScentLibraryPage from "../pages/ScentLibraryPage";
import WeeklyReviewPage from "../pages/WeeklyReviewPage";
import { generateDailyResult } from "../logic/recommendationEngine";
import {
  findDailyResult,
  getDailyResults,
  getOwnedPerfumes,
  getProfile,
  recordScentGap,
  saveDailyResult,
} from "../logic/storage";
import type { DailyInput, DailyResult, OwnedPerfume, UserProfile } from "../types";

const tabItems = [
  { route: "home" as const, label: "首页", icon: Home },
  { route: "records" as const, label: "记录", icon: CalendarDays },
  { route: "library" as const, label: "香气库", icon: BookOpen },
  { route: "profile" as const, label: "我的", icon: UserRound },
];

export default function App() {
  const [route, setRoute] = useState<RouteName>("home");
  const [results, setResults] = useState<DailyResult[]>([]);
  const [profile, setProfile] = useState<UserProfile | undefined>();
  const [ownedPerfumes, setOwnedPerfumes] = useState<OwnedPerfume[]>([]);
  const [draftInput, setDraftInput] = useState<DailyInput | undefined>();
  const [currentResult, setCurrentResult] = useState<DailyResult | undefined>();

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const refresh = () => {
    setResults(getDailyResults());
    setProfile(getProfile());
    setOwnedPerfumes(getOwnedPerfumes());
  };

  useEffect(() => {
    refresh();
  }, []);

  const navigate = (next: RouteName) => {
    if (next === "result" && !currentResult) {
      const saved = findDailyResult(today);
      if (saved) setCurrentResult(saved);
    }
    setRoute(next);
  };

  const generate = (input: DailyInput) => {
    setDraftInput(input);
    setCurrentResult(undefined);
    setRoute("result");
    window.setTimeout(() => {
      const result = generateDailyResult(input, profile, ownedPerfumes);
      setCurrentResult(result);
    }, 650);
  };

  const saveResult = (result: DailyResult) => {
    saveDailyResult({ ...result, updatedAt: new Date().toISOString() });
    if (result.scentGap) recordScentGap(result.scentGap.family, result.date);
    refresh();
  };

  const openRecord = (result: DailyResult) => {
    setCurrentResult(result);
    setRoute("result");
  };

  const showOnboarding = route === "onboarding" || !profile?.onboardingCompleted;
  const showBottomTabs = !showOnboarding && !["input", "result", "weekly"].includes(route);

  return (
    <div className="page-shell">
      <div className="mx-auto min-h-screen w-full max-w-[430px] bg-[#f7f2e9] shadow-[0_0_80px_rgba(41,37,36,0.12)]">
        <main className={showBottomTabs ? "min-h-screen pb-24" : "min-h-screen"}>
          {showOnboarding && <OnboardingPage onDone={() => { refresh(); setRoute("home"); }} />}
          {!showOnboarding && route === "home" && <HomePage today={today} navigate={navigate} results={results} ownedPerfumesCount={ownedPerfumes.length} wardrobeOnboarded={!!profile?.onboardingCompleted} />}
          {route === "input" && <DailyInputPage today={today} initialInput={draftInput} onGenerate={generate} onCancel={() => setRoute("home")} />}
          {route === "result" && (
            <DailyResultPage
              result={currentResult}
              onSave={saveResult}
              onEdit={() => {
                setCurrentResult(undefined);
                setRoute("input");
              }}
              onDone={() => setRoute("records")}
              onAddPerfume={() => setRoute("library")}
              isSaved={!!currentResult && results.some((item) => item.date === currentResult.date)}
            />
          )}
          {route === "records" && <RecordsPage results={results} onOpen={openRecord} onCreate={() => setRoute("input")} onWeekly={() => setRoute("weekly")} />}
          {route === "weekly" && <WeeklyReviewPage results={results} onCreate={() => setRoute("input")} onBack={() => setRoute("records")} />}
          {route === "library" && <ScentLibraryPage ownedPerfumes={ownedPerfumes} onChanged={refresh} />}
          {route === "profile" && <ProfilePage profile={profile} onSaved={refresh} navigate={navigate} today={today} results={results} />}
        </main>

        {showBottomTabs && (
          <nav className="fixed bottom-0 left-1/2 z-30 grid w-full max-w-[430px] -translate-x-1/2 grid-cols-4 border-t border-stone-200 bg-[#fbf8f1]/95 px-3 pb-3 pt-2 backdrop-blur">
            {tabItems.map(({ route: itemRoute, label, icon: Icon }) => (
              <button
                key={itemRoute}
                className={`flex flex-col items-center gap-1 rounded-md px-2 py-2 text-xs ${
                  route === itemRoute ? "bg-stone-950 text-white" : "text-stone-500"
                }`}
                onClick={() => navigate(itemRoute)}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>
        )}

        {showBottomTabs && (
          <button
            className="fixed bottom-24 left-1/2 z-20 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-stone-950 text-white shadow-soft"
            onClick={() => navigate("input")}
            aria-label="生成今日香气故事"
          >
            <Sparkles size={22} />
          </button>
        )}
      </div>
    </div>
  );
}
