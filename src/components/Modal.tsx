import { X } from "lucide-react";
import type { ReactNode } from "react";

export default function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-stone-950/35 px-4 pb-4">
      <section className="w-full max-w-[390px] rounded-lg bg-[#fbf8f1] p-5 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-stone-950">{title}</h2>
          <button className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-stone-600" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </section>
    </div>
  );
}
