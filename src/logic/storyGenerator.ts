import type { DailyInput, ScentFamilyKey } from "../types";

const titles: Record<ScentFamilyKey, string[]> = {
  clean: ["今天是“重新整理自己”的一天", "今天适合保持清醒和边界", "今天的你，不需要很响亮"],
  calm: ["今天适合把自己轻轻放下来", "今天需要一点柔软的包裹感", "今天先照顾好自己的感受"],
  bright: ["今天适合重新亮起来", "今天适合轻轻启动自己", "今天有一点新的风吹进来"],
  deep: ["今天适合进入自己的深处", "今天适合安静、专注、不被打扰", "今天的你，需要一个低噪音世界"],
  soft: ["今天适合温柔一点靠近世界", "今天的你，可以柔软但不失去自己", "今天适合一点亲近和松弛"],
};

const stories: Record<ScentFamilyKey, string> = {
  clean: "今天的你并不是没有能量，只是需要一个更清爽的入口。与其强迫自己立刻进入战斗状态，不如先把感官变轻。一点白茶、白麝香或轻木质，会比浓烈的香水更适合你。它提醒你：清醒也是一种温柔。",
  calm: "今天你可能更需要被安放，而不是被推动。适合选择米香、檀木、柔和琥珀或轻奶香，让身体先慢慢放松下来。今天不必急着证明什么，先让自己有安全感，很多事情会自然恢复秩序。",
  bright: "今天适合给自己一点明亮的刺激。柑橘、橙花、绿叶或无花果，会像打开窗户一样，让新的空气进来。你不需要一下子完成很多事，只要先让自己重新动起来。",
  deep: "今天适合把注意力收回来。冷木质、茶香、雪松或一点焚香，会帮你和外界保持适当距离。不是逃避世界，而是给自己的思考留出空间。今天的关键词是：沉进去，但不消失。",
  soft: "今天适合一种柔软但不失边界的气味。轻白花、柔麝香、米香或淡淡奶香，会让你显得更亲近，也更放松。它不是讨好别人，而是在提醒你：温柔也可以很有力量。",
};

const actions: Record<ScentFamilyKey, string[]> = {
  clean: ["整理一个桌面、一个文件夹，或者一个拖延已久的小决定。", "今天少解释一点，把一件事清楚地完成。", "给自己留一个干净的开始。"],
  calm: ["睡前提前 10 分钟放下手机。", "给自己倒一杯温水，慢一点完成今天。", "今天不要逼自己恢复太快。"],
  bright: ["主动开始一件小事，不需要完美。", "出门走 10 分钟，让身体先动起来。", "给一个人发出你一直想发的信息。"],
  deep: ["留 20 分钟不被打扰的时间，只处理一件重要的事。", "写下今天脑子里最重要的一个问题。", "把通知关掉一小段时间。"],
  soft: ["对自己或别人说一句更柔软的话。", "穿一件让你觉得舒服的衣服。", "允许今天不用那么紧绷。"],
};

const colors: Record<ScentFamilyKey, { name: string; description: string }> = {
  clean: { name: "雾灰绿", description: "像清晨玻璃上的薄雾，干净、轻、带一点清醒的边界。" },
  calm: { name: "奶杏棕", description: "温热但不厚重，像把自己慢慢放回身体里。" },
  bright: { name: "柠檬草绿", description: "明亮、透气、带着一点重新开始的速度。" },
  deep: { name: "墨蓝绿", description: "低饱和、安静，有进入内在秩序的力量。" },
  soft: { name: "淡玫瑰米", description: "柔软、亲近，又保留一层舒服的距离。" },
};

const pick = <T,>(items: T[], seed: string) => items[Math.abs([...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0)) % items.length];

export function generateTitle(family: ScentFamilyKey, input: DailyInput) {
  return pick(titles[family], `${input.date}${input.scene}${input.emotion}`);
}

export function generateColor(family: ScentFamilyKey) {
  return colors[family];
}

export function generateStoryText(family: ScentFamilyKey, input: DailyInput) {
  const eventLine = input.eventText?.trim() ? `你提到“${input.eventText.trim()}”，这让今天的气味更像一个私人的标记。` : "";
  return `${stories[family]}${eventLine}`;
}

export function generateActionText(family: ScentFamilyKey, input: DailyInput) {
  return pick(actions[family], `${input.bodyStatus}${input.desiredVibe}${input.date}`);
}
