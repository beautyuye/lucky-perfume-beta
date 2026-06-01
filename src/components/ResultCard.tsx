import type { ReactNode } from "react";

interface ResultCardProps {
  title: string;
  children: ReactNode;
}

export default function ResultCard({ title, children }: ResultCardProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white/75 p-5">
      <h3 className="text-sm font-medium text-stone-500">{title}</h3>
      <div className="mt-3 text-stone-800">{children}</div>
    </section>
  );
}
