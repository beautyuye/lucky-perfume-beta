import type {
  DailyResult,
  DailyUseChoice,
  OwnedPerfume,
  RecommendationFeedback,
  RecommendationRole,
  ScentFamilyKey,
  ScentGap,
  UserFeedback,
  UserProfile,
  WishlistItem,
} from "../types";
import { perfumes } from "../data/perfumes";
import { getScentElements } from "../data/visuals";

const profileKey = "scent_calendar_user_profile";
const resultsKey = "scent_calendar_daily_results";
const feedbackKey = "scent_calendar_recommendation_feedback";
const ownedPerfumesKey = "scent_calendar_owned_perfumes";
const wishlistKey = "scent_calendar_wishlist";
const dailyChoicesKey = "scent_calendar_daily_choices";
const scentGapsKey = "scent_calendar_scent_gaps";
const onboardingKey = "scent_calendar_wardrobe_onboarded";
const userFeedbackKey = "scent_calendar_user_feedback";

const safeParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export function getProfile(): UserProfile | undefined {
  const profile = safeParse<UserProfile | undefined>(localStorage.getItem(profileKey), undefined);
  return profile ? { ...profile, onboardingCompleted: profile.onboardingCompleted ?? hasCompletedWardrobeOnboarding() } : undefined;
}

export function saveProfile(profile: UserProfile) {
  localStorage.setItem(profileKey, JSON.stringify(profile));
}

export function getDailyResults(): DailyResult[] {
  return safeParse<DailyResult[]>(localStorage.getItem(resultsKey), []).map(normalizeResult).sort((a, b) => b.date.localeCompare(a.date));
}

export function saveDailyResult(result: DailyResult) {
  const next = [result, ...getDailyResults().filter((item) => item.date !== result.date)];
  localStorage.setItem(resultsKey, JSON.stringify(next.sort((a, b) => b.date.localeCompare(a.date))));
}

export function findDailyResult(date: string) {
  return getDailyResults().find((item) => item.date === date);
}

export function clearAllData() {
  localStorage.removeItem(profileKey);
  localStorage.removeItem(resultsKey);
  localStorage.removeItem(feedbackKey);
  localStorage.removeItem(ownedPerfumesKey);
  localStorage.removeItem(wishlistKey);
  localStorage.removeItem(dailyChoicesKey);
  localStorage.removeItem(scentGapsKey);
  localStorage.removeItem(onboardingKey);
  localStorage.removeItem(userFeedbackKey);
}

export function getRecommendationFeedback(): RecommendationFeedback[] {
  return safeParse<RecommendationFeedback[]>(localStorage.getItem(feedbackKey), []);
}

export function saveRecommendationFeedback(feedback: RecommendationFeedback) {
  const next = [
    feedback,
    ...getRecommendationFeedback().filter((item) => !(item.date === feedback.date && item.perfumeId === feedback.perfumeId)),
  ];
  localStorage.setItem(feedbackKey, JSON.stringify(next));
}

export function getOwnedPerfumes(): OwnedPerfume[] {
  return safeParse<OwnedPerfume[]>(localStorage.getItem(ownedPerfumesKey), []);
}

export function saveOwnedPerfumes(items: OwnedPerfume[]) {
  localStorage.setItem(ownedPerfumesKey, JSON.stringify(items));
}

export function addOwnedPerfume(item: OwnedPerfume) {
  const next = [item, ...getOwnedPerfumes().filter((owned) => owned.id !== item.id)];
  saveOwnedPerfumes(next);
}

export function removeOwnedPerfume(id: string) {
  saveOwnedPerfumes(getOwnedPerfumes().filter((item) => item.id !== id));
}

export function hasCompletedWardrobeOnboarding() {
  return localStorage.getItem(onboardingKey) === "true";
}

export function setWardrobeOnboarded(value = true) {
  localStorage.setItem(onboardingKey, value ? "true" : "false");
}

export function getWishlist(): WishlistItem[] {
  return safeParse<WishlistItem[]>(localStorage.getItem(wishlistKey), []);
}

export function saveWishlistItem(item: WishlistItem) {
  const next = [item, ...getWishlist().filter((current) => current.perfumeId !== item.perfumeId)];
  localStorage.setItem(wishlistKey, JSON.stringify(next));
}

export function getDailyChoices(): DailyUseChoice[] {
  return safeParse<DailyUseChoice[]>(localStorage.getItem(dailyChoicesKey), []);
}

export function saveDailyChoice(choice: DailyUseChoice) {
  const next = [choice, ...getDailyChoices().filter((item) => !(item.date === choice.date && item.action === choice.action))];
  localStorage.setItem(dailyChoicesKey, JSON.stringify(next));
}

export function getTodayChoice(date: string) {
  return getDailyChoices().find((choice) => choice.date === date && ["use_owned", "life_alternative", "no_perfume"].includes(choice.action));
}

export function getUserFeedback(): UserFeedback[] {
  return safeParse<UserFeedback[]>(localStorage.getItem(userFeedbackKey), []);
}

export function saveUserFeedback(feedback: UserFeedback) {
  localStorage.setItem(userFeedbackKey, JSON.stringify([feedback, ...getUserFeedback()]));
}

export function getScentGaps(): ScentGap[] {
  return safeParse<ScentGap[]>(localStorage.getItem(scentGapsKey), []);
}

export function recordScentGap(family: ScentFamilyKey, date: string) {
  const gaps = getScentGaps();
  const existing = gaps.find((gap) => gap.family === family);
  const nextGap = existing
    ? {
        ...existing,
        count: existing.dates.includes(date) ? existing.count : existing.count + 1,
        dates: existing.dates.includes(date) ? existing.dates : [date, ...existing.dates].slice(0, 30),
        latestDate: date,
      }
    : { family, count: 1, dates: [date], latestDate: date };
  localStorage.setItem(scentGapsKey, JSON.stringify([nextGap, ...gaps.filter((gap) => gap.family !== family)]));
}

export function catalogPerfumeToOwned(perfumeId: string): OwnedPerfume | undefined {
  const perfume = perfumes.find((item) => item.id === perfumeId);
  if (!perfume) return undefined;
  return {
    id: `owned_${perfume.id}`,
    source: "catalog",
    perfumeId: perfume.id,
    displayName: perfume.displayName,
    scentNickname: perfume.scentNickname,
    family: perfume.family,
    secondaryFamilies: perfume.secondaryFamilies,
    notes: perfume.notes,
    moodDescription: perfume.moodDescription,
    simpleDescription: perfume.simpleDescription,
    suitableScenes: perfume.suitableScenes,
    suitableVibes: perfume.suitableVibes,
    avoidFor: perfume.avoidFor,
    moodImageUrl: perfume.moodImageUrl,
    productImageUrl: perfume.productImageUrl,
    scentElements: perfume.scentElements ?? getScentElements(perfume.notes),
    intensity: perfume.intensity,
    diffusion: perfume.diffusion,
    riskLevel: perfume.riskLevel,
    createdAt: new Date().toISOString(),
  };
}

export function customOwnedPerfume(family: ScentFamilyKey, label: string): OwnedPerfume {
  const familyDefaults: Record<ScentFamilyKey, { name: string; notes: string[]; image: string; description: string }> = {
    clean: { name: "我的皂感香", notes: ["皂感", "白麝香", "轻木质"], image: "mood-clean-white-shirt", description: "像干净衣物和低存在感的白麝香，适合通勤和需要清爽边界的时候。" },
    calm: { name: "我的木质香", notes: ["檀木", "米香", "琥珀"], image: "mood-calm-wood-room", description: "像温暖木质房间，适合想被安放、放慢一点的时候。" },
    bright: { name: "我的柑橘香", notes: ["柑橘", "绿叶", "轻果香"], image: "mood-bright-citrus", description: "像打开窗户后的明亮空气，适合提神和重新启动。" },
    deep: { name: "我的茶木香", notes: ["茶香", "雪松", "焚香"], image: "mood-deep-paper", description: "像纸页、茶气和安静木质，适合专注、独处和深度工作。" },
    soft: { name: "我的柔软花香", notes: ["柔麝香", "玫瑰", "米香"], image: "mood-soft-knit", description: "像柔软针织和贴肤麝香，适合亲近但不想太用力表达。" },
  };
  const item = familyDefaults[family];
  return {
    id: `custom_${family}_${Date.now()}`,
    source: "custom",
    displayName: label || item.name,
    scentNickname: label || item.name,
    family,
    notes: item.notes,
    moodDescription: item.description,
    simpleDescription: item.description,
    suitableScenes: ["办公室", "居家", "通勤", "深度工作"],
    suitableVibes: ["干净专业", "温柔松弛", "安静沉浸", "有边界"],
    avoidFor: ["如果今天很敏感，先少量使用"],
    moodImageUrl: item.image,
    scentElements: getScentElements(item.notes),
    intensity: "medium",
    diffusion: "medium",
    riskLevel: "low",
    createdAt: new Date().toISOString(),
  };
}

function normalizeResult(result: DailyResult): DailyResult {
  const storedPerfumes = result.recommendedPerfumes?.map((perfume) => perfumes.find((current) => current.id === perfume.id) ?? perfume);
  const fallbackPerfumes = storedPerfumes?.length ? storedPerfumes : perfumes.filter((perfume) => perfume.family === result.mainFamily).slice(0, 3);
  const recommendations =
    result.recommendations ??
    fallbackPerfumes.slice(0, 3).map((perfume, index) => ({
      role: (index === 0 ? "best_today" : index === 1 ? "safe_daily" : "expressive") as RecommendationRole,
      label: index === 0 ? "最适合今天" : index === 1 ? "更安全日常" : "更有表达感",
      perfume,
      reason: perfume.simpleDescription ?? "适合今天的状态和场景。",
      difference: index === 0 ? `如果你想最贴合今天：选 ${perfume.displayName}` : index === 1 ? `如果你想最安全：选 ${perfume.displayName}` : `如果你想更有表达感：选 ${perfume.displayName}`,
    }));
  const lead = recommendations[0]?.perfume ?? fallbackPerfumes[0] ?? perfumes[0];
  const futureRecommendation = result.futureRecommendation ?? recommendations[0];
  return {
    ...result,
    recommendedPerfumes: fallbackPerfumes,
    recommendations,
    scentName: result.scentName ?? lead.scentNickname ?? result.scentKeywords?.[0] ?? "今日气味",
    moodImageUrl: result.moodImageUrl ?? lead.moodImageUrl ?? "mood-clean-tea-rain",
    coverLine: result.coverLine ?? lead.moodDescription ?? result.colorDescription,
    futureRecommendation,
    lifestyleAlternative: result.lifestyleAlternative ?? "泡一杯淡茶，穿一件刚洗过的浅色衣服，把桌面擦干净。这不是香水，但也是一种气味秩序。",
  };
}
