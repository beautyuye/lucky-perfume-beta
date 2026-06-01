import type { ScentFamily, ScentFamilyKey } from "../types";

export const scentFamilies: Record<ScentFamilyKey, ScentFamily> = {
  clean: {
    name: "干净清醒",
    notes: ["白茶", "白麝香", "皂感", "鸢尾", "轻木质"],
    color: "雾白 / 灰绿 / 浅蓝",
    suitableFor: ["办公室", "高层汇报", "深度工作", "通勤"],
    avoidWhen: ["想被安抚"],
  },
  calm: {
    name: "安定包裹",
    notes: ["檀木", "米香", "奶香", "琥珀", "轻焚香"],
    color: "米色 / 暖棕 / 奶白",
    suitableFor: ["居家", "睡前", "经期前", "想被安抚"],
    avoidWhen: ["闷热", "户外"],
  },
  bright: {
    name: "明亮启动",
    notes: ["柑橘", "橙花", "绿叶", "无花果", "轻果香"],
    color: "柠檬黄 / 草绿 / 橙色",
    suitableFor: ["想提神", "约会", "聚会", "运动", "想重新开始"],
    avoidWhen: ["高度烦躁"],
  },
  deep: {
    name: "沉浸思考",
    notes: ["雪松", "冷木质", "墨香", "焚香", "茶香"],
    color: "深蓝 / 墨绿 / 冷灰",
    suitableFor: ["深度工作", "咖啡馆", "安静沉浸", "有边界"],
    avoidWhen: ["低落严重"],
  },
  soft: {
    name: "温柔亲近",
    notes: ["白花", "轻玫瑰", "米香", "柔麝香", "淡奶香"],
    color: "淡粉 / 奶白 / 香槟色",
    suitableFor: ["约会", "温柔松弛", "聚会", "亲近自然"],
    avoidWhen: ["容易晕白花", "烦躁"],
  },
};

export const familyLabel = (family: ScentFamilyKey) => scentFamilies[family].name;
