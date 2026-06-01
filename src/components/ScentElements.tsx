import type { ScentElement } from "../types";

export default function ScentElements({ elements }: { elements: ScentElement[] }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {elements.map((element) => (
        <div key={element.name} className="rounded-md bg-[#f7f2e9] p-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
            <span className="text-lg">{element.name.slice(0, 1)}</span>
          </div>
          <p className="mt-2 text-xs font-medium text-stone-800">{element.name}</p>
          <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-stone-500">{element.description}</p>
        </div>
      ))}
    </div>
  );
}
