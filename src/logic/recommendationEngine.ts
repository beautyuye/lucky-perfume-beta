import { perfumes } from "../data/perfumes";
import { scentFamilies } from "../data/scentFamilies";
import { scentFamilyColors } from "../data/visuals";
import type { DailyInput, DailyResult, OwnedPerfume, Perfume, RecommendationRole, ScentFamilyKey, UserProfile } from "../types";
import { generateActionText, generateColor, generateStoryText, generateTitle } from "./storyGenerator";

type Scores = Record<ScentFamilyKey, number>;
type RuleMap = Record<string, Partial<Scores>>;

const keys: ScentFamilyKey[] = ["clean", "calm", "bright", "deep", "soft"];
const emptyScores = (): Scores => ({ clean: 0, calm: 0, bright: 0, deep: 0, soft: 0 });
const apply = (scores: Scores, rules: RuleMap, value?: string) => {
  Object.entries(rules[value ?? ""] ?? {}).forEach(([family, points]) => {
    scores[family as ScentFamilyKey] += points ?? 0;
  });
};

const bodyRules: RuleMap = {
  清爽: { clean: 2, bright: 1 },
  疲惫: { bright: 2, clean: 1 },
  烦躁: { clean: 2, calm: 1 },
  敏感: { calm: 2, clean: 1 },
  沉重: { bright: 2, clean: 1 },
  想被安抚: { calm: 3, soft: 1 },
  想提神: { bright: 3, clean: 1 },
};

const emotionRules: RuleMap = {
  平静: { clean: 1, deep: 1 },
  焦虑: { calm: 2, clean: 1 },
  烦躁: { clean: 2, deep: 1 },
  低落: { bright: 2, soft: 1 },
  松弛: { soft: 2, calm: 1 },
  有力量: { deep: 2, clean: 1 },
  想逃避: { calm: 2, deep: 1 },
  想重新开始: { bright: 2, clean: 1 },
};

const sceneRules: RuleMap = {
  办公室: { clean: 3, deep: 1 },
  高层汇报: { clean: 3, deep: 2 },
  深度工作: { deep: 3, clean: 1 },
  户外: { bright: 2, clean: 1 },
  居家: { calm: 2, soft: 1 },
  咖啡馆: { deep: 2, clean: 1 },
  健身房: { bright: 2, clean: 2 },
  约会: { soft: 3, bright: 1 },
  聚会: { bright: 2, soft: 2 },
  睡前: { calm: 3, deep: 1 },
  出差: { clean: 2, deep: 1 },
};

const outfitRules: RuleMap = {
  通勤: { clean: 2 },
  运动: { bright: 2, clean: 1 },
  极简: { clean: 2, deep: 1 },
  温柔: { soft: 2, calm: 1 },
  正式: { clean: 3, deep: 1 },
  休闲: { bright: 1, soft: 1 },
  松弛: { calm: 1, soft: 1 },
  有气场: { deep: 2, clean: 2 },
};

const vibeRules: RuleMap = {
  干净专业: { clean: 3 },
  温柔松弛: { soft: 2, calm: 1 },
  清冷高级: { deep: 2, clean: 2 },
  明亮有活力: { bright: 3 },
  安静沉浸: { deep: 3 },
  有边界: { clean: 2, deep: 2 },
  亲近自然: { bright: 1, soft: 1 },
  有力量: { deep: 2, clean: 1 },
};

const specialRules: RuleMap = {
  经期前: { calm: 2, soft: 1 },
  经期中: { calm: 3 },
  经期后: { bright: 1, clean: 1 },
};

function applyAvoidancePenalty(scores: Scores, profile?: UserProfile) {
  profile?.scentAvoidances.forEach((avoidance) => {
    if (["太甜", "白花太重", "奶香太腻"].includes(avoidance)) scores.soft -= 1;
    if (["太浓", "扩散太强", "辛香太冲"].includes(avoidance)) scores.deep -= 1;
    if (["太冷", "太商业"].includes(avoidance)) scores.clean -= 1;
    if (avoidance === "留香太短") scores.bright -= 1;
  });
  if (profile?.sensitiveToScent) {
    scores.deep -= 1;
    scores.soft -= 1;
    scores.clean += 1;
  }
}

function generateProductTypes(scene: string, family: ScentFamilyKey) {
  const base = family === "clean" ? ["低扩散香水", "衣物香氛", "清爽身体乳"] : family === "calm" ? ["柔和香膏", "睡前香氛", "身体油"] : family === "bright" ? ["清新古龙水", "身体喷雾", "轻盈淡香水"] : family === "deep" ? ["木质香水", "茶香香氛", "线香"] : ["柔麝香水", "香氛身体乳", "轻花香喷雾"];
  return [...new Set(scene === "办公室" || scene === "高层汇报" ? ["低扩散香水", ...base.slice(0, 2)] : base)];
}

function generateAvoidNotes(input: DailyInput, family: ScentFamilyKey) {
  const avoid = new Set<string>();
  if (["烦躁", "敏感"].includes(input.bodyStatus) || input.specialStatus === "经期中") {
    ["浓甜香", "重白花", "辛辣东方调", "强扩散香"].forEach((item) => avoid.add(item));
  }
  if (family === "bright") avoid.add("过酸的柑橘");
  if (family === "calm") avoid.add("厚重美食调");
  if (family === "deep") avoid.add("烟熏感过强的木质");
  if (family === "soft") avoid.add("脂粉感过重的花香");
  if (family === "clean") avoid.add("存在感过强的皂感");
  return [...avoid].slice(0, 4);
}

function generateUsageAdvice(input: DailyInput, family: ScentFamilyKey) {
  if (["办公室", "高层汇报", "深度工作"].includes(input.scene)) {
    return "建议喷 1-2 下，靠近手腕内侧或衣摆，避免颈侧和过强扩散，让气味成为安静的辅助。";
  }
  if (input.scene === "睡前" || family === "calm") {
    return "适合少量用在睡衣袖口或枕边远处，让气味保持柔和，不压迫呼吸。";
  }
  if (["约会", "聚会"].includes(input.scene)) {
    return "可以喷在发尾或外套内侧，靠近时才被闻到，保留一点亲近感。";
  }
  return "建议轻喷在衣摆或手腕，先少量试香，再根据当天状态补喷。";
}

function matchesFamily(perfume: Perfume, family: ScentFamilyKey) {
  return perfume.family === family || perfume.secondaryFamilies?.includes(family);
}

function ownedMatchesFamily(perfume: OwnedPerfume, family: ScentFamilyKey) {
  return perfume.family === family || perfume.secondaryFamilies?.includes(family);
}

function scoreTodayFit(perfume: Perfume, input: DailyInput, family: ScentFamilyKey) {
  let score = matchesFamily(perfume, family) ? 6 : 0;
  if (perfume.suitableScenes.includes(input.scene)) score += 4;
  if (perfume.suitableScenes.includes(input.outfit)) score += 1;
  if (perfume.suitableVibes.includes(input.desiredVibe)) score += 4;
  if (perfume.suitableVibes.includes(input.bodyStatus)) score += 2;
  if (perfume.riskLevel === "low") score += 1;
  if (input.bodyStatus === "敏感" && perfume.diffusion === "low") score += 2;
  if (input.bodyStatus === "想提神" && perfume.family === "bright") score += 2;
  if (input.bodyStatus === "想被安抚" && ["calm", "soft"].includes(perfume.family)) score += 2;
  return score;
}

function scoreOwnedFit(perfume: OwnedPerfume, input: DailyInput, family: ScentFamilyKey, secondaryFamily: ScentFamilyKey) {
  let score = ownedMatchesFamily(perfume, family) ? 8 : ownedMatchesFamily(perfume, secondaryFamily) ? 5 : 0;
  if (perfume.suitableScenes.includes(input.scene)) score += 4;
  if (perfume.suitableVibes.includes(input.desiredVibe)) score += 4;
  if (perfume.suitableVibes.includes(input.bodyStatus)) score += 2;
  if (perfume.riskLevel === "low") score += 2;
  if (perfume.diffusion === "low" && ["敏感", "烦躁", "焦虑"].includes(input.bodyStatus)) score += 2;
  if (perfume.intensity === "high" && ["敏感", "烦躁", "焦虑"].includes(input.bodyStatus)) score -= 3;
  return score;
}

function safetyScore(perfume: Perfume, input: DailyInput) {
  const risk = perfume.riskLevel === "low" ? 5 : perfume.riskLevel === "medium" ? 2 : 0;
  const diffusion = perfume.diffusion === "low" ? 3 : perfume.diffusion === "medium" ? 2 : 0;
  const intensity = perfume.intensity === "low" ? 3 : perfume.intensity === "medium" ? 2 : 0;
  const daily = perfume.suitableScenes.some((scene) => ["办公室", "通勤", "居家"].includes(scene)) ? 3 : 0;
  const today = perfume.suitableScenes.includes(input.scene) ? 2 : 0;
  return risk + diffusion + intensity + daily + today;
}

function expressionScore(perfume: Perfume, input: DailyInput) {
  let score = perfume.suitableVibes.includes(input.desiredVibe) ? 5 : 0;
  if (["有边界", "有力量", "清冷高级", "安静沉浸", "明亮有活力"].includes(input.desiredVibe)) score += 3;
  if (perfume.riskLevel === "medium") score += 2;
  if (perfume.family === "deep" || perfume.family === "bright") score += 2;
  if (perfume.suitableScenes.includes(input.scene)) score += 1;
  return score;
}

function roleReason(perfume: Perfume, input: DailyInput, role: RecommendationRole) {
  if (role === "best_today") {
    return `它和你今天的“${input.emotion} / ${input.scene} / ${input.desiredVibe}”最贴近，${perfume.simpleDescription}`;
  }
  if (role === "safe_daily") {
    return `它的风险更低，扩散和浓度都比较克制，适合不想出错的${input.scene}场景。`;
  }
  return `它比前两款更有性格，适合你今天想呈现“${input.desiredVibe}”时，让气味被轻轻感知。`;
}

function roleDifference(perfume: Perfume, role: RecommendationRole) {
  if (role === "best_today") return `如果你想最贴合今天的状态：选 ${perfume.displayName}`;
  if (role === "safe_daily") return `如果你想最安全、最日常：选 ${perfume.displayName}`;
  return `如果你想更有表达感：选 ${perfume.displayName}`;
}

function generateThreeRecommendations(input: DailyInput, mainFamily: ScentFamilyKey, secondaryFamily: ScentFamilyKey) {
  const familyCandidates = perfumes.filter((perfume) => matchesFamily(perfume, mainFamily) || matchesFamily(perfume, secondaryFamily));
  const bestToday = [...familyCandidates].sort((a, b) => scoreTodayFit(b, input, mainFamily) - scoreTodayFit(a, input, mainFamily))[0] ?? perfumes[0];
  const safeDaily =
    [...familyCandidates]
      .filter((perfume) => perfume.id !== bestToday.id)
      .sort((a, b) => safetyScore(b, input) - safetyScore(a, input))[0] ??
    perfumes.find((perfume) => perfume.riskLevel === "low" && perfume.id !== bestToday.id) ??
    perfumes[1];
  const expressive =
    perfumes
      .filter((perfume) => perfume.id !== bestToday.id && perfume.id !== safeDaily.id)
      .sort((a, b) => expressionScore(b, input) - expressionScore(a, input))[0] ?? perfumes[2];

  return [
    { role: "best_today" as const, label: "最适合今天", perfume: bestToday },
    { role: "safe_daily" as const, label: "更安全日常", perfume: safeDaily },
    { role: "expressive" as const, label: "更有表达感", perfume: expressive },
  ].map(({ role, label, perfume }) => ({
    role,
    label,
    perfume,
    reason: roleReason(perfume, input, role),
    difference: roleDifference(perfume, role),
  }));
}

function generateOwnedRecommendation(input: DailyInput, mainFamily: ScentFamilyKey, secondaryFamily: ScentFamilyKey, ownedPerfumes: OwnedPerfume[]) {
  if (!ownedPerfumes.length) return undefined;
  const ranked = [...ownedPerfumes]
    .map((ownedPerfume) => ({ ownedPerfume, score: scoreOwnedFit(ownedPerfume, input, mainFamily, secondaryFamily) }))
    .sort((a, b) => b.score - a.score);
  const winner = ranked[0];
  const matchLevel: "high" | "close" | "fallback" = winner.score >= 12 ? "high" : winner.score >= 7 ? "close" : "fallback";
  const reason =
    matchLevel === "high"
      ? `你已有的香水里，它最接近今天需要的“${scentFamilies[mainFamily].name}”。${winner.ownedPerfume.simpleDescription}`
      : matchLevel === "close"
        ? `它不是完全命中，但和今天的${input.scene}、${input.desiredVibe}不违和，可以作为就近替代。`
        : `今天没有特别贴合的香，这支相对克制，适合先少量使用，不给身体增加负担。`;
  return {
    ownedPerfume: winner.ownedPerfume,
    matchLevel,
    reason,
    usageAdvice: generateUsageAdvice(input, winner.ownedPerfume.family),
  };
}

function generateFutureRecommendation(input: DailyInput, mainFamily: ScentFamilyKey, secondaryFamily: ScentFamilyKey, ownedPerfumes: OwnedPerfume[]) {
  const ownedPerfumeIds = new Set(ownedPerfumes.map((item) => item.perfumeId).filter(Boolean));
  const candidates = perfumes.filter((perfume) => !ownedPerfumeIds.has(perfume.id) && (matchesFamily(perfume, mainFamily) || matchesFamily(perfume, secondaryFamily)));
  const perfume = [...(candidates.length ? candidates : perfumes.filter((item) => !ownedPerfumeIds.has(item.id)))]
    .sort((a, b) => scoreTodayFit(b, input, mainFamily) - scoreTodayFit(a, input, mainFamily))[0] ?? perfumes[0];
  return {
    role: "best_today" as const,
    label: "未来可以试试",
    perfume,
    reason: `它比你现有香水更贴近今天的“${scentFamilies[mainFamily].name}”，尤其适合${perfume.suitableScenes.slice(0, 3).join("、")}。`,
    difference: `如果未来想补一支更贴合这类日子的香，可以先试 ${perfume.displayName}`,
  };
}

function lifestyleAlternative(input: DailyInput, family: ScentFamilyKey) {
  if (family === "clean") return "泡一杯淡茶，穿一件刚洗过的浅色衣服，把桌面擦干净。这不是香水，但也是一种气味秩序。";
  if (family === "calm") return "换上柔软的家居服，点一盏暖灯，喝一口温水。今天的气味可以先从安全感开始。";
  if (family === "bright") return "切一颗柑橘，打开窗户走 10 分钟，让身体先接触一点明亮空气。";
  if (family === "deep") return "清出 20 分钟安静时间，泡一杯茶，关掉通知，让纸张、木桌和呼吸成为今天的气味。";
  return "换一件柔软衣服，使用无香身体乳，给自己一点干净贴肤的温柔。";
}

function generateCustomScentConcept(input: DailyInput, family: ScentFamilyKey) {
  const notes = scentFamilies[family].notes;
  return {
    name: family === "clean" ? "雾中白茶" : family === "calm" ? "暖木安放" : family === "bright" ? "晨光无花果" : family === "deep" ? "冷杉纸页" : "柔光肌肤",
    concept: `为今天的“${input.emotion} / ${input.desiredVibe}”预留的专属香气概念。`,
    topNotes: notes.slice(0, 2),
    middleNotes: notes.slice(2, 4),
    baseNotes: notes.slice(4),
    suitableScene: [input.scene],
    moodImageUrl: `mood-${family}-concept`,
    story: `它像一段只属于今天的气味草稿，把${input.scene}里的你调成更接近自己的样子。`,
  };
}

export function generateDailyResult(input: DailyInput, profile?: UserProfile, ownedPerfumes: OwnedPerfume[] = []): DailyResult {
  const scores = emptyScores();
  apply(scores, bodyRules, input.bodyStatus);
  apply(scores, emotionRules, input.emotion);
  apply(scores, sceneRules, input.scene);
  apply(scores, outfitRules, input.outfit);
  apply(scores, vibeRules, input.desiredVibe);
  apply(scores, specialRules, input.specialStatus);
  applyAvoidancePenalty(scores, profile);

  const sorted = [...keys].sort((a, b) => scores[b] - scores[a]);
  const mainFamily = sorted[0];
  const secondaryFamily = sorted[1];
  const color = generateColor(mainFamily);
  const familyColor = scentFamilyColors[mainFamily];
  const now = new Date().toISOString();
  const recommendations = generateThreeRecommendations(input, mainFamily, secondaryFamily);
  const ownedRecommendation = generateOwnedRecommendation(input, mainFamily, secondaryFamily, ownedPerfumes);
  const futureRecommendation = generateFutureRecommendation(input, mainFamily, secondaryFamily, ownedPerfumes);
  const leadPerfume = recommendations[0].perfume;
  const hasFamilyInWardrobe = ownedPerfumes.some((perfume) => ownedMatchesFamily(perfume, mainFamily));

  return {
    date: input.date,
    title: generateTitle(mainFamily, input),
    colorName: familyColor.name ?? color.name,
    colorDescription: familyColor.description ?? color.description,
    mainFamily,
    secondaryFamily,
    scentKeywords: scentFamilies[mainFamily].notes.slice(0, 3),
    recommendedNotes: scentFamilies[mainFamily].notes,
    recommendedProductTypes: generateProductTypes(input.scene, mainFamily),
    recommendedPerfumes: recommendations.map((item) => item.perfume),
    recommendations,
    ownedRecommendation,
    futureRecommendation,
    lifestyleAlternative: lifestyleAlternative(input, mainFamily),
    scentGap: hasFamilyInWardrobe ? undefined : { family: mainFamily, count: 1, dates: [input.date], latestDate: input.date },
    avoidNotes: generateAvoidNotes(input, mainFamily),
    usageAdvice: generateUsageAdvice(input, mainFamily),
    storyText: generateStoryText(mainFamily, input),
    actionText: generateActionText(mainFamily, input),
    moodImageUrl: leadPerfume.moodImageUrl,
    scentName: leadPerfume.scentNickname,
    coverLine: leadPerfume.moodDescription,
    customScentConcept: generateCustomScentConcept(input, mainFamily),
    input,
    createdAt: now,
    updatedAt: now,
  };
}
