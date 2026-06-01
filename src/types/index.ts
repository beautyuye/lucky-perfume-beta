export type ScentFamilyKey = "clean" | "calm" | "bright" | "deep" | "soft";

export interface ScentFamily {
  name: string;
  notes: string[];
  color: string;
  suitableFor: string[];
  avoidWhen: string[];
}

export interface UserProfile {
  nickname?: string;
  city?: string;
  mbti?: string;
  wuxing?: string;
  scentPreferences: string[];
  scentAvoidances: string[];
  sensitiveToScent?: boolean;
  workEnvironment?: string;
  onboardingCompleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DailyInput {
  date: string;
  bodyStatus: string;
  emotion: string;
  scene: string;
  outfit: string;
  desiredVibe: string;
  eventText?: string;
  specialStatus?: string;
}

export type RecommendationRole = "best_today" | "safe_daily" | "expressive";
export type FeedbackValue = "want_to_try" | "not_for_me" | "owned";

export interface ScentElement {
  name: string;
  imageUrl: string;
  description: string;
}

export interface Perfume {
  id: string;
  brand: string;
  name: string;
  chineseName?: string;
  displayName: string;
  scentNickname: string;
  family: ScentFamilyKey;
  secondaryFamilies?: ScentFamilyKey[];
  notes: string[];
  moodDescription: string;
  simpleDescription: string;
  suitableScenes: string[];
  suitableVibes: string[];
  avoidFor: string[];
  productImageUrl?: string;
  moodImageUrl: string;
  scentElements?: ScentElement[];
  intensity: "low" | "medium" | "high";
  diffusion: "low" | "medium" | "high";
  riskLevel: "low" | "medium" | "high";
}

export interface ScentRecommendation {
  role: RecommendationRole;
  label: string;
  perfume: Perfume;
  reason: string;
  difference: string;
}

export interface RecommendationFeedback {
  date: string;
  perfumeId: string;
  feedback: FeedbackValue;
  createdAt: string;
}

export interface OwnedPerfume {
  id: string;
  source: "catalog" | "custom";
  perfumeId?: string;
  displayName: string;
  scentNickname: string;
  family: ScentFamilyKey;
  secondaryFamilies?: ScentFamilyKey[];
  notes: string[];
  moodDescription: string;
  simpleDescription: string;
  suitableScenes: string[];
  suitableVibes: string[];
  avoidFor: string[];
  moodImageUrl: string;
  productImageUrl?: string;
  scentElements?: ScentElement[];
  intensity: "low" | "medium" | "high";
  diffusion: "low" | "medium" | "high";
  riskLevel: "low" | "medium" | "high";
  createdAt: string;
}

export interface OwnedScentRecommendation {
  ownedPerfume: OwnedPerfume;
  matchLevel: "high" | "close" | "fallback";
  reason: string;
  usageAdvice: string;
}

export interface WishlistItem {
  id?: string;
  perfumeId: string;
  date: string;
  reason: string;
  scentFamily?: ScentFamilyKey;
  scentNickname?: string;
  createdAt: string;
}

export interface DailyUseChoice {
  date: string;
  action: "use_owned" | "swap_owned" | "no_perfume" | "future_wishlist" | "future_not_interested" | "not_for_me" | "life_alternative" | "shared" | "saved";
  selectedType?: "owned_perfume" | "future_perfume" | "life_alternative";
  ownedPerfumeId?: string;
  perfumeId?: string;
  selectedScentConcept?: string;
  scentFamily?: ScentFamilyKey;
  usageAdvice?: string;
  storyText?: string;
  createdAt: string;
}

export interface UserFeedback {
  id: string;
  date: string;
  targetType: "perfume" | "recommendation" | "story";
  targetId?: string;
  action: "selected_today" | "want_to_try" | "not_interested" | "not_for_me" | "used" | "shared" | "saved";
  reason?: string;
  createdAt: string;
}

export interface ScentGap {
  family: ScentFamilyKey;
  count: number;
  dates: string[];
  latestDate: string;
}

export interface CustomScentConcept {
  name: string;
  concept: string;
  topNotes: string[];
  middleNotes: string[];
  baseNotes: string[];
  suitableScene: string[];
  moodImageUrl: string;
  story: string;
}

export interface DailyResult {
  date: string;
  title: string;
  colorName: string;
  colorDescription: string;
  mainFamily: ScentFamilyKey;
  secondaryFamily: ScentFamilyKey;
  scentKeywords: string[];
  recommendedNotes: string[];
  recommendedProductTypes: string[];
  recommendedPerfumes: Perfume[];
  recommendations: ScentRecommendation[];
  ownedRecommendation?: OwnedScentRecommendation;
  futureRecommendation: ScentRecommendation;
  lifestyleAlternative: string;
  scentGap?: ScentGap;
  avoidNotes: string[];
  usageAdvice: string;
  storyText: string;
  actionText: string;
  moodImageUrl: string;
  scentName: string;
  coverLine: string;
  customScentConcept?: CustomScentConcept;
  input: DailyInput;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyReview {
  startDate: string;
  endDate: string;
  topEmotions: string[];
  topScenes: string[];
  topVibes: string[];
  topFamilies: string[];
  weeklyKeyword: string;
  summaryText: string;
  nextWeekScentAdvice: string;
  nextWeekAction: string;
  recordsCount: number;
}
