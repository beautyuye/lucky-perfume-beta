import type { ScentElement, ScentFamilyKey } from "../types";

export const scentFamilyColors: Record<ScentFamilyKey, { name: string; hex: string; description: string }> = {
  clean: { name: "雾灰绿", hex: "#C9D6CE", description: "像雨后窗台和刚整理好的桌面" },
  calm: { name: "奶油米", hex: "#E8DDC8", description: "像温热牛奶和睡前台灯" },
  bright: { name: "柑橘黄", hex: "#F4C95D", description: "像早晨阳光和剥开的橙子" },
  deep: { name: "冷杉绿", hex: "#415A4A", description: "像夜晚森林和安静书桌" },
  soft: { name: "浅玫瑰粉", hex: "#E8C7C8", description: "像干净皮肤和柔软针织" },
};

const elementDescriptions: Record<string, string> = {
  绿茶: "清爽、微涩，让气味变轻。",
  白茶: "柔和茶感，像干净空气。",
  柑橘: "明亮提神，适合启动自己。",
  白麝香: "贴肤、干净，降低攻击性。",
  皂感: "像刚洗过的衣物和毛巾。",
  雪松: "清冷木质，带来边界感。",
  檀木: "稳定温暖，让身体慢下来。",
  米香: "柔软低压，有安抚感。",
  奶香: "温热包裹，但需要控制甜度。",
  琥珀: "暖意和留香感。",
  焚香: "安静内收，适合思考。",
  无花果: "绿意和柔软果感。",
  玫瑰: "柔和亲近，有一点表达。",
  鸢尾: "粉感、干净、带一点高级感。",
  绿叶: "自然、透气、像开窗。",
};

export function getScentElements(notes: string[]): ScentElement[] {
  return notes.slice(0, 3).map((note) => ({
    name: note,
    imageUrl: `element-${note}`,
    description: elementDescriptions[note] ?? `${note} 是今天气味结构里的一块拼图。`,
  }));
}
