import { Check, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import Modal from "../components/Modal";
import MoodImage from "../components/MoodImage";
import ProductImage from "../components/ProductImage";
import ScentElements from "../components/ScentElements";
import Toast from "../components/Toast";
import { perfumes } from "../data/perfumes";
import { familyLabel, scentFamilies } from "../data/scentFamilies";
import { getScentElements, scentFamilyColors } from "../data/visuals";
import { addOwnedPerfume, catalogPerfumeToOwned, customOwnedPerfume, removeOwnedPerfume, setWardrobeOnboarded } from "../logic/storage";
import type { OwnedPerfume, ScentFamilyKey } from "../types";

interface ScentLibraryPageProps {
  ownedPerfumes: OwnedPerfume[];
  onChanged: () => void;
}

const customTypes: Array<{ label: string; family: ScentFamilyKey }> = [
  { label: "我的皂感香", family: "clean" },
  { label: "我的茶香", family: "deep" },
  { label: "我的木质香", family: "calm" },
  { label: "我的柑橘香", family: "bright" },
  { label: "我的玫瑰/柔软香", family: "soft" },
  { label: "我的白麝香", family: "clean" },
  { label: "我的奶香", family: "calm" },
  { label: "我也说不清", family: "clean" },
];

const familyLines: Record<ScentFamilyKey, string> = {
  clean: "像刚洗干净的白衬衫和整理过的桌面。",
  calm: "像睡前台灯和温热牛奶。",
  bright: "像早晨打开窗，新的空气进来。",
  deep: "像夜晚书桌和安静森林。",
  soft: "像干净皮肤和柔软针织。",
};

export default function ScentLibraryPage({ ownedPerfumes, onChanged }: ScentLibraryPageProps) {
  const [mode, setMode] = useState<"intro" | "search" | "type" | "none">("intro");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [detailFamily, setDetailFamily] = useState<ScentFamilyKey | undefined>();

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 1600);
  };

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return perfumes.slice(0, 8);
    return perfumes.filter((perfume) => `${perfume.brand} ${perfume.name} ${perfume.chineseName ?? ""} ${perfume.scentNickname}`.toLowerCase().includes(term));
  }, [query]);

  const addCatalog = (perfumeId: string) => {
    const owned = catalogPerfumeToOwned(perfumeId);
    if (!owned) return;
    addOwnedPerfume(owned);
    setWardrobeOnboarded(true);
    notify("已加入我的香水库");
    onChanged();
  };

  const addCustom = (family: ScentFamilyKey, label: string) => {
    addOwnedPerfume(customOwnedPerfume(family, label));
    setWardrobeOnboarded(true);
    notify("已按气味类型添加");
    onChanged();
  };

  const noPerfumeMode = () => {
    setWardrobeOnboarded(true);
    setMode("none");
    notify("已进入无香水模式");
    onChanged();
  };

  return (
    <div className="px-5 pb-8 pt-8">
      <Toast message={toast} />
      <p className="text-sm tracking-[0.16em] text-stone-400">香气库</p>
      <h1 className="mt-2 font-serif text-3xl leading-tight text-stone-950">这是一张你的气味地图。</h1>

      <section className="mt-6 rounded-lg bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-stone-900">我的香水库</p>
            <p className="mt-1 text-xs text-stone-500">已添加 {ownedPerfumes.length} 支</p>
          </div>
          <button className="rounded-md bg-stone-950 px-3 py-2 text-xs text-white" onClick={() => setMode("intro")}>添加</button>
        </div>
        {ownedPerfumes.length ? (
          <div className="mt-4 space-y-3">
            {ownedPerfumes.map((owned) => (
              <article key={owned.id} className="flex gap-3 rounded-md bg-[#f7f2e9] p-3">
                <ProductImage label={owned.displayName} className="h-16 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-lg text-stone-950">{owned.displayName}</p>
                  <p className="mt-1 text-xs text-stone-500">{familyLabel(owned.family)} · {owned.notes.join(" / ")}</p>
                </div>
                <button className="text-stone-400" onClick={() => { removeOwnedPerfume(owned.id); notify("已从香水库移除"); onChanged(); }} aria-label="删除香水">
                  <Trash2 size={16} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-stone-500">还没有添加。没关系，你也可以先进入无香水模式。</p>
        )}
      </section>

      {mode === "intro" && (
        <section className="mt-5 rounded-lg bg-[#efe8dc] p-4">
          <p className="font-serif text-2xl text-stone-950">你现在有香水吗？</p>
          <div className="mt-4 grid gap-3">
            <button className="rounded-md bg-stone-950 px-4 py-3 text-left text-sm text-white" onClick={() => setMode("search")}>搜索添加 / 按品牌添加</button>
            <button className="rounded-md bg-white px-4 py-3 text-left text-sm text-stone-800" onClick={() => setMode("type")}>有，但我不记得名字</button>
            <button className="rounded-md bg-white px-4 py-3 text-left text-sm text-stone-800" onClick={noPerfumeMode}>暂时没有</button>
          </div>
        </section>
      )}

      {mode === "search" && (
        <section className="mt-5 rounded-lg bg-white p-4 shadow-sm">
          <label className="flex items-center gap-2 rounded-md bg-[#f7f2e9] px-3 py-3">
            <Search size={17} className="text-stone-400" />
            <input className="w-full bg-transparent text-sm outline-none" placeholder="输入品牌或香水名，例如：祖马龙、檀道、绿茶、Blanche" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <div className="mt-4 space-y-3">
            {filtered.length ? filtered.map((perfume) => {
              const owned = ownedPerfumes.some((item) => item.perfumeId === perfume.id);
              return (
                <article key={perfume.id} className="flex gap-3 rounded-md border border-stone-200 p-3">
                  <ProductImage label={perfume.displayName} className="h-16 w-16 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg leading-tight text-stone-950">{perfume.scentNickname}</p>
                    <p className="mt-1 text-xs text-stone-500">{perfume.displayName}</p>
                    <p className="mt-1 text-xs text-stone-400">{perfume.notes.join(" / ")}</p>
                  </div>
                  <button className="flex h-9 w-9 items-center justify-center rounded-md bg-stone-950 text-white disabled:bg-stone-200" disabled={owned} onClick={() => addCatalog(perfume.id)}>
                    {owned ? <Check size={16} /> : <Plus size={16} />}
                  </button>
                </article>
              );
            }) : (
              <div className="rounded-lg border border-dashed border-stone-300 bg-white/70 p-4">
                <p className="font-serif text-xl text-stone-950">暂时没有找到这款香水。</p>
                <p className="mt-2 text-sm text-stone-500">你可以手动添加、只记录它的大致气味，或者换个关键词再试。</p>
                <div className="mt-4 grid gap-2">
                  <button className="rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={() => addCustom("clean", query || "我的未命名香水")}>手动添加</button>
                  <button className="rounded-md bg-white px-4 py-3 text-sm text-stone-700" onClick={() => setMode("type")}>按气味类型添加</button>
                  <button className="rounded-md bg-white px-4 py-3 text-sm text-stone-700" onClick={() => setQuery("")}>重新搜索</button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {mode === "type" && (
        <section className="mt-5 rounded-lg bg-white p-4 shadow-sm">
          <p className="font-medium text-stone-900">不记得名字也没关系，它大概像什么味道？</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {customTypes.map((item) => (
              <button key={item.label} className="rounded-md border border-stone-200 px-3 py-3 text-left text-sm text-stone-700" onClick={() => addCustom(item.family, item.label)}>
                {item.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {mode === "none" && (
        <section className="mt-5 rounded-lg border border-dashed border-stone-300 bg-white/60 p-4">
          <p className="font-serif text-xl text-stone-950">没关系。气味不只来自香水。</p>
          <p className="mt-2 text-sm leading-6 text-stone-500">你依然可以生成今日气味故事，我们会给你生活气味替代方案，也会温和提示未来可以试试的香。</p>
        </section>
      )}

      <section className="mt-6">
        <p className="text-sm font-medium text-stone-700">按气味风格查看</p>
        <div className="mt-3 space-y-3">
          {(["clean", "calm", "bright", "deep", "soft"] as const).map((family) => {
            const color = scentFamilyColors[family];
            return (
              <button key={family} className="w-full rounded-lg bg-white p-3 text-left shadow-sm" onClick={() => setDetailFamily(family)}>
                <MoodImage id={`mood-${family}-concept`} label={familyLabel(family)} className="h-32" />
                <div className="mt-3 flex items-center gap-2">
                  <span className="h-5 w-5 rounded-full" style={{ backgroundColor: color.hex }} />
                  <p className="font-serif text-2xl text-stone-950">{familyLabel(family)}</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-stone-500">{familyLines[family]}</p>
                <p className="mt-2 text-xs text-stone-400">{scentFamilies[family].notes.slice(0, 4).join(" / ")}</p>
              </button>
            );
          })}
        </div>
      </section>

      {detailFamily && <FamilyDetail family={detailFamily} ownedPerfumes={ownedPerfumes} onClose={() => setDetailFamily(undefined)} />}
    </div>
  );
}

function FamilyDetail({ family, ownedPerfumes, onClose }: { family: ScentFamilyKey; ownedPerfumes: OwnedPerfume[]; onClose: () => void }) {
  const color = scentFamilyColors[family];
  const representative = perfumes.filter((perfume) => perfume.family === family).slice(0, 3);
  const ownedRelated = ownedPerfumes.filter((perfume) => perfume.family === family || perfume.secondaryFamilies?.includes(family));
  return (
    <Modal title={familyLabel(family)} onClose={onClose}>
      <MoodImage id={`mood-${family}-concept`} label={familyLabel(family)} className="h-40" />
      <div className="mt-4 flex items-center gap-3">
        <span className="h-10 w-10 rounded-full" style={{ backgroundColor: color.hex }} />
        <p className="text-sm leading-6 text-stone-600">{color.name}：{color.description}</p>
      </div>
      <div className="mt-4">
        <ScentElements elements={getScentElements(scentFamilies[family].notes)} />
      </div>
      <p className="mt-4 text-sm leading-6 text-stone-600">适合：{scentFamilies[family].suitableFor.join("、")}</p>
      <p className="mt-2 text-sm leading-6 text-stone-500">不适合：{scentFamilies[family].avoidWhen.join("、") || "没有明显禁忌，按当天状态少量使用。"}</p>
      <p className="mt-4 text-sm font-medium text-stone-900">代表香水</p>
      <div className="mt-2 space-y-2">
        {representative.map((perfume) => (
          <p key={perfume.id} className="rounded-md bg-white p-3 text-sm text-stone-600">{perfume.scentNickname} · {perfume.displayName}</p>
        ))}
      </div>
      <p className="mt-4 text-sm font-medium text-stone-900">我已有的相关香水</p>
      <p className="mt-2 text-sm text-stone-500">{ownedRelated.length ? ownedRelated.map((item) => item.displayName).join("、") : "还没有这一类，可先用相近气味替代。"}</p>
    </Modal>
  );
}
