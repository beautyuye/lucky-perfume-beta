import { ArrowLeft, Bookmark, Camera, RotateCcw } from "lucide-react";
import { useState } from "react";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import MoodImage from "../components/MoodImage";
import ProductImage from "../components/ProductImage";
import ResultCard from "../components/ResultCard";
import ScentElements from "../components/ScentElements";
import Toast from "../components/Toast";
import { perfumes } from "../data/perfumes";
import { familyLabel } from "../data/scentFamilies";
import { getScentElements, scentFamilyColors } from "../data/visuals";
import {
  getOwnedPerfumes,
  saveDailyChoice,
  saveRecommendationFeedback,
  saveUserFeedback,
  saveWishlistItem,
} from "../logic/storage";
import type { DailyResult, FeedbackValue, OwnedPerfume } from "../types";

interface DailyResultPageProps {
  result?: DailyResult;
  isSaved: boolean;
  onSave: (result: DailyResult) => void;
  onEdit: () => void;
  onDone: () => void;
  onAddPerfume: () => void;
}

const notInterestedReasons = ["不喜欢这个品牌", "不喜欢这个气味方向", "太贵", "不想买新香", "今天不想考虑"];

export default function DailyResultPage({ result, isSaved, onSave, onEdit, onDone, onAddPerfume }: DailyResultPageProps) {
  const [toast, setToast] = useState("");
  const [selectedOwnedId, setSelectedOwnedId] = useState<string | undefined>();
  const [wishlistAdded, setWishlistAdded] = useState(false);
  const [modal, setModal] = useState<"swap" | "share" | "save" | "notInterested" | undefined>();
  const [showLifeAlternative, setShowLifeAlternative] = useState(false);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  };

  if (!result) {
    return (
      <div className="px-5 py-16">
        <EmptyState title="正在调出今天的气味" description="如果停留太久，可以返回重新生成。" actionLabel="重新生成" onAction={onEdit} />
      </div>
    );
  }

  const future = result.futureRecommendation;
  const owned = result.ownedRecommendation;
  const familyColor = scentFamilyColors[result.mainFamily];
  const futureElements = future.perfume.scentElements ?? getScentElements(future.perfume.notes);
  const ownedElements = owned?.ownedPerfume.scentElements ?? getScentElements(owned?.ownedPerfume.notes ?? result.recommendedNotes);

  const saveChoice = (action: Parameters<typeof saveDailyChoice>[0]["action"], extra?: { ownedPerfumeId?: string; perfumeId?: string }) => {
    saveDailyChoice({
      date: result.date,
      action,
      selectedType: action === "life_alternative" || action === "no_perfume" ? "life_alternative" : action === "future_wishlist" ? "future_perfume" : "owned_perfume",
      selectedScentConcept: result.scentName,
      scentFamily: result.mainFamily,
      usageAdvice: owned?.usageAdvice ?? result.usageAdvice,
      storyText: result.storyText,
      ...extra,
      createdAt: new Date().toISOString(),
    });
  };

  const feedback = (perfumeId: string, value: FeedbackValue) => {
    saveRecommendationFeedback({ date: result.date, perfumeId, feedback: value, createdAt: new Date().toISOString() });
  };

  const chooseOwned = (ownedPerfumeId = owned?.ownedPerfume.id) => {
    if (!ownedPerfumeId) return;
    setSelectedOwnedId(ownedPerfumeId);
    saveChoice("use_owned", { ownedPerfumeId });
    saveUserFeedback({ id: `fb_${Date.now()}`, date: result.date, targetType: "recommendation", targetId: ownedPerfumeId, action: "selected_today", createdAt: new Date().toISOString() });
    notify("已保存为今天的香气选择");
  };

  const addWishlist = () => {
    saveWishlistItem({ id: `wish_${future.perfume.id}`, perfumeId: future.perfume.id, date: result.date, reason: future.reason, scentFamily: future.perfume.family, scentNickname: future.perfume.scentNickname, createdAt: new Date().toISOString() });
    setWishlistAdded(true);
    saveChoice("future_wishlist", { perfumeId: future.perfume.id });
    feedback(future.perfume.id, "want_to_try");
    saveUserFeedback({ id: `fb_${Date.now()}`, date: result.date, targetType: "perfume", targetId: future.perfume.id, action: "want_to_try", createdAt: new Date().toISOString() });
    notify("已加入想试清单。之后会根据你的记录，为你整理适合的气味 package。");
  };

  const saveCurrentResult = () => {
    onSave(result);
    saveChoice("saved");
    saveUserFeedback({ id: `fb_${Date.now()}`, date: result.date, targetType: "story", action: "saved", createdAt: new Date().toISOString() });
    setModal(undefined);
    notify(isSaved ? "已覆盖今天的香气记录" : "已保存今天的香气记录");
  };

  const lifeAlternative = () => {
    setShowLifeAlternative(true);
    saveChoice("life_alternative");
    notify("已保存为今日生活气味");
  };

  return (
    <div className="pb-8">
      <Toast message={toast} />
      <header className="sticky top-0 z-20 flex items-center justify-between bg-[#f7f2e9]/95 px-5 py-4 backdrop-blur">
        <button className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-stone-700" onClick={onDone} aria-label="返回记录">
          <ArrowLeft size={18} />
        </button>
        <p className="text-sm font-medium text-stone-800">今日香气故事</p>
        <button className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-stone-700" onClick={onEdit} aria-label="重新生成">
          <RotateCcw size={17} />
        </button>
      </header>

      <section className="px-5">
        <MoodImage id={result.moodImageUrl} label={result.scentName} className="h-72" />
        <div className="-mt-14 relative mx-4 rounded-lg bg-white/95 p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-full border border-white shadow-sm" style={{ backgroundColor: familyColor.hex }} />
            <div>
              <p className="text-xs tracking-[0.2em] text-stone-400">今日主色</p>
              <p className="text-sm text-stone-600">{familyColor.name} · {familyColor.description}</p>
            </div>
          </div>
          <h1 className="mt-5 font-serif text-3xl leading-tight text-stone-950">{result.title}</h1>
          <p className="mt-3 text-sm text-stone-500">{familyLabel(result.mainFamily)} · {result.scentName}</p>
          <p className="mt-4 text-sm leading-7 text-stone-600">{result.storyText}</p>
        </div>
      </section>

      <section className="mt-6 space-y-4 px-5">
        {owned ? (
          <ResultCard title="今日就用它">
            <div className={`rounded-lg border p-3 ${selectedOwnedId === owned.ownedPerfume.id ? "border-stone-950 bg-[#f7f2e9]" : "border-transparent bg-white"}`}>
              <div className="grid grid-cols-[1fr_92px] gap-3">
                <MoodImage id={owned.ownedPerfume.moodImageUrl} label={owned.ownedPerfume.scentNickname} className="h-28" />
                <ProductImage label={owned.ownedPerfume.displayName} className="h-28" />
              </div>
              <p className="mt-3 font-serif text-2xl leading-tight text-stone-950">{owned.ownedPerfume.displayName}</p>
              <p className="mt-1 text-sm text-stone-500">{owned.ownedPerfume.scentNickname}</p>
              <p className="mt-3 text-sm leading-6 text-stone-700">{owned.ownedPerfume.moodDescription}</p>
              <div className="mt-4">
                <ScentElements elements={ownedElements} />
              </div>
              <div className="mt-4 rounded-md bg-white/80 p-3">
                <p className="text-xs text-stone-400">为什么是它</p>
                <p className="mt-1 text-sm leading-6 text-stone-700">{owned.reason}</p>
              </div>
              {(selectedOwnedId === owned.ownedPerfume.id || showLifeAlternative) && (
                <div className="mt-3 rounded-md bg-white/80 p-3">
                  <p className="text-xs text-stone-400">今日使用建议</p>
                  <p className="mt-1 text-sm leading-6 text-stone-700">{owned.usageAdvice}</p>
                </div>
              )}
              <div className="mt-4 grid gap-2">
                <button className="rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={() => chooseOwned()}>
                  {selectedOwnedId === owned.ownedPerfume.id ? "今日已选择" : "今天就选它"}
                </button>
                <button className="rounded-md border border-stone-300 bg-white px-4 py-3 text-sm text-stone-700" onClick={() => setModal("swap")}>换一支已有香</button>
                <button className="rounded-md border border-stone-300 bg-white px-4 py-3 text-sm text-stone-700" onClick={() => { saveChoice("no_perfume"); setShowLifeAlternative(true); notify("已记录：今天不用香水"); }}>我今天不用香水</button>
              </div>
            </div>
          </ResultCard>
        ) : (
          <ResultCard title="今天没有必须喷香水">
            <p className="font-serif text-2xl text-stone-950">{result.scentName}</p>
            <p className="mt-3 text-sm leading-7 text-stone-600">你还没有添加香水库，所以今天先给你气味方向和生活替代。等你添加已有香水后，我会优先从你的香水里挑一支。</p>
            <button className="mt-4 rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={() => { saveChoice("no_perfume"); setShowLifeAlternative(true); notify("已记录：今天不用香水"); }}>我今天不用香水</button>
          </ResultCard>
        )}

        <ResultCard title="未来可以试试">
          <div className="grid grid-cols-[1fr_92px] gap-3">
            <MoodImage id={future.perfume.moodImageUrl} label={future.perfume.scentNickname} className="h-28" />
            <ProductImage label={future.perfume.displayName} className="h-28" />
          </div>
          <p className="mt-4 font-serif text-2xl leading-tight text-stone-950">{future.perfume.scentNickname}</p>
          <p className="mt-1 text-sm text-stone-500">{future.perfume.displayName}</p>
          <p className="mt-4 text-sm leading-7 text-stone-600">{future.reason}</p>
          <div className="mt-4">
            <ScentElements elements={futureElements} />
          </div>
          <p className="mt-3 text-xs leading-5 text-stone-500">你会需要它的场景：{future.perfume.suitableScenes.slice(0, 4).join("、")}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button className="rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={addWishlist}>{wishlistAdded ? "已加入想试" : "加入想试清单"}</button>
            <button className="rounded-md border border-stone-300 bg-white px-4 py-3 text-sm text-stone-700" onClick={() => setModal("notInterested")}>不感兴趣</button>
          </div>
        </ResultCard>

        {(showLifeAlternative || !owned) && (
          <ResultCard title="生活气味替代">
            <p className="text-sm leading-7">{result.lifestyleAlternative}</p>
            <button className="mt-4 rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={lifeAlternative}>保存为今日生活气味</button>
          </ResultCard>
        )}

        {result.scentGap && (
          <ResultCard title="气味缺口">
            <p className="text-sm leading-7">你今天需要的是“{familyLabel(result.scentGap.family)}”，但你的香水库里暂时没有这类气味。我们会先用生活替代或就近香水帮你过好今天。</p>
          </ResultCard>
        )}

        <ResultCard title="今日避雷">
          <p className="text-sm leading-7">{result.avoidNotes.join("、")}</p>
        </ResultCard>
      </section>

      <div className="sticky bottom-0 mt-6 grid grid-cols-2 gap-3 border-t border-stone-200 bg-[#fbf8f1]/95 px-5 py-4 backdrop-blur">
        <button className="flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-3 text-sm text-stone-700" onClick={() => { setModal("share"); saveUserFeedback({ id: `fb_${Date.now()}`, date: result.date, targetType: "story", action: "shared", createdAt: new Date().toISOString() }); }}>
          <Camera size={16} />
          分享截图
        </button>
        <button className="flex items-center justify-center gap-2 rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={() => (isSaved ? setModal("save") : saveCurrentResult())}>
          <Bookmark size={16} />
          {isSaved ? "覆盖保存" : "保存结果"}
        </button>
      </div>

      {modal === "swap" && (
        <SwapModal
          onClose={() => setModal(undefined)}
          onSelect={(item) => {
            setSelectedOwnedId(item.id);
            saveChoice("swap_owned", { ownedPerfumeId: item.id });
            setModal(undefined);
            notify("已换成这支已有香");
          }}
          onAddPerfume={() => {
            setModal(undefined);
            onAddPerfume();
          }}
        />
      )}
      {modal === "share" && (
        <Modal title="分享卡片预览" onClose={() => setModal(undefined)}>
          <div className="rounded-lg bg-white p-4">
            <p className="text-xs tracking-[0.18em] text-stone-400">今日气味</p>
            <p className="mt-2 font-serif text-2xl text-stone-950">{result.scentName}</p>
            <p className="mt-2 text-sm text-stone-500">{result.colorName} · {result.scentKeywords.join(" / ")}</p>
            <p className="mt-4 text-sm leading-6 text-stone-700">{result.storyText.slice(0, 72)}...</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-stone-500">这是你的今日香气故事卡片。你可以截图保存或分享给朋友。</p>
          <button className="mt-4 w-full rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={() => setModal(undefined)}>我知道了</button>
        </Modal>
      )}
      {modal === "save" && (
        <Modal title="覆盖今天的记录？" onClose={() => setModal(undefined)}>
          <p className="text-sm leading-6 text-stone-600">今天已经有一条香气记录。要用当前结果覆盖吗？</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button className="rounded-md border border-stone-300 bg-white px-4 py-3 text-sm text-stone-700" onClick={() => setModal(undefined)}>取消</button>
            <button className="rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={saveCurrentResult}>覆盖保存</button>
          </div>
        </Modal>
      )}
      {modal === "notInterested" && (
        <Modal title="为什么不感兴趣？" onClose={() => setModal(undefined)}>
          <div className="grid gap-2">
            {notInterestedReasons.map((reason) => (
              <button
                key={reason}
                className="rounded-md bg-white px-4 py-3 text-left text-sm text-stone-700"
                onClick={() => {
                  saveChoice("future_not_interested", { perfumeId: future.perfume.id });
                  feedback(future.perfume.id, "not_for_me");
                  saveUserFeedback({ id: `fb_${Date.now()}`, date: result.date, targetType: "perfume", targetId: future.perfume.id, action: "not_interested", reason, createdAt: new Date().toISOString() });
                  setModal(undefined);
                  notify("已记录你的反馈");
                }}
              >
                {reason}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

function SwapModal({ onClose, onSelect, onAddPerfume }: { onClose: () => void; onSelect: (item: OwnedPerfume) => void; onAddPerfume: () => void }) {
  const ownedPerfumes = getOwnedPerfumes();
  return (
    <Modal title="从你已有的香水里换一支" onClose={onClose}>
      {ownedPerfumes.length ? (
        <div className="max-h-[55vh] space-y-3 overflow-y-auto">
          {ownedPerfumes.map((item) => (
            <article key={item.id} className="flex gap-3 rounded-md bg-white p-3">
              <MoodImage id={item.moodImageUrl} label={item.scentNickname} className="h-16 w-16 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-lg text-stone-950">{item.displayName}</p>
                <p className="mt-1 text-xs text-stone-500">{item.notes.join(" / ")}</p>
                <p className="mt-1 text-xs text-stone-400">与今日匹配度：可作为已有香替代</p>
              </div>
              <button className="rounded-md bg-stone-950 px-3 py-2 text-xs text-white" onClick={() => onSelect(item)}>选它</button>
            </article>
          ))}
        </div>
      ) : (
        <div>
          <p className="text-sm leading-6 text-stone-600">你还没有添加香水。先添加几支，之后我们就能从你的香水里帮你挑选。</p>
          <button className="mt-4 w-full rounded-md bg-stone-950 px-4 py-3 text-sm text-white" onClick={onAddPerfume}>去添加香水</button>
        </div>
      )}
    </Modal>
  );
}
