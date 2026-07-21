import { WorkSummary } from "@/types";
import WorksFilter from "./WorksFilter";

export default function Works({ works }: { works: WorkSummary[] }) {
  return (
    <section id="works" className="py-32 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="mb-16">
          <div className="inline-flex items-center gap-3 mb-5">
            <span className="w-8 h-px bg-purple-400" />
            <span className="text-xs tracking-[0.25em] text-purple-400 uppercase">
              Works
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Selected Works
          </h2>
        </div>

        <WorksFilter works={works} />
      </div>
    </section>
  );
}
