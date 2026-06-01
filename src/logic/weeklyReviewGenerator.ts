import { familyLabel } from "../data/scentFamilies";
import type { DailyResult, WeeklyReview } from "../types";

const topValues = (values: string[], limit = 3) => {
  const counts = values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([value]) => value);
};

const recentSevenDays = (results: DailyResult[]) => {
  const sorted = [...results].sort((a, b) => b.date.localeCompare(a.date));
  const newest = sorted[0]?.date;
  if (!newest) return [];
  const newestDate = new Date(`${newest}T00:00:00`);
  const boundary = new Date(newestDate);
  boundary.setDate(newestDate.getDate() - 6);
  return sorted.filter((item) => {
    const itemDate = new Date(`${item.date}T00:00:00`);
    return itemDate >= boundary && itemDate <= newestDate;
  });
};

function keyword(topEmotions: string[], topFamilies: string[]) {
  if (topFamilies.includes("clean")) return "恢复秩序";
  if (topFamilies.includes("calm")) return "重新安放";
  if (topFamilies.includes("bright")) return "慢慢启动";
  if (topFamilies.includes("deep")) return "向内聚焦";
  if (topEmotions.includes("低落")) return "温柔回温";
  return "轻轻更新";
}

function summary(topEmotions: string[], topScenes: string[], topFamilies: string[]) {
  const familyNames = topFamilies.map((family) => familyLabel(family as DailyResult["mainFamily"])).join("、");
  return `这一周你最常出现的状态是 ${topEmotions.join("、")}，生活场景集中在 ${topScenes.join("、")}。气味上，你反复靠近 ${familyNames}。这不是简单的偏好，而像是身体在提醒你：哪些空间让你变得稳定，哪些气味能帮你把节奏重新拿回来。`;
}

function scentAdvice(topFamilies: string[]) {
  if (topFamilies.includes("calm")) return "下周可以尝试绿茶、无花果、轻柑橘，从安放进入轻盈生长。";
  if (topFamilies.includes("bright")) return "下周可以加入白茶、轻木质或柔麝香，让明亮感更稳定。";
  if (topFamilies.includes("deep")) return "下周适合用茶香、雪松搭配一点柑橘，保留专注，也留出呼吸。";
  if (topFamilies.includes("soft")) return "下周可以尝试白麝香、米香和一点绿叶，让温柔更有边界。";
  return "下周可以尝试绿茶、无花果、轻柑橘，从“恢复”进入“生长”。";
}

function actionAdvice(topEmotions: string[]) {
  if (topEmotions.includes("焦虑") || topEmotions.includes("烦躁")) return "每天给自己留 10 分钟，不输入任何信息，只感受身体和呼吸。";
  if (topEmotions.includes("低落")) return "每天完成一件很小但可见的事，让自己看到正在推进。";
  if (topEmotions.includes("有力量")) return "把这一周最有效的节奏记录下来，下周继续复用。";
  return "每天留一个小空白，记录当日最明显的一种感受。";
}

export function generateWeeklyReview(results: DailyResult[]): WeeklyReview | null {
  const recent = recentSevenDays(results);
  if (recent.length < 3) return null;

  const topEmotions = topValues(recent.map((item) => item.input.emotion));
  const topScenes = topValues(recent.map((item) => item.input.scene));
  const topVibes = topValues(recent.map((item) => item.input.desiredVibe));
  const topFamilies = topValues(recent.map((item) => item.mainFamily));

  return {
    startDate: recent[recent.length - 1].date,
    endDate: recent[0].date,
    topEmotions,
    topScenes,
    topVibes,
    topFamilies,
    weeklyKeyword: keyword(topEmotions, topFamilies),
    summaryText: summary(topEmotions, topScenes, topFamilies),
    nextWeekScentAdvice: scentAdvice(topFamilies),
    nextWeekAction: actionAdvice(topEmotions),
    recordsCount: recent.length,
  };
}
