"use client";

import { useState } from "react";
import WorkCard from "./WorkCard";
import WorkModal from "./WorkModal";
import { Work } from "@/types";

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "3DCG", label: "3DCG" },
  { key: "Animation", label: "Animation" },
  { key: "VJ", label: "VJ" },
  { key: "Video", label: "Video" },
  { key: "Graphic", label: "Graphic" },
  { key: "3D Print", label: "3D Print" },
];

export default function WorksFilter({ works }: { works: Work[] }) {
  const [active, setActive] = useState("all");
  const [selectedWork, setSelectedWork] = useState<Work | null>(null);

  const filtered =
    active === "all" ? works : works.filter((w) => w.categories.includes(active));

  const availableCategories = CATEGORIES.filter(
    (cat) =>
      cat.key === "all" || works.some((w) => w.categories.includes(cat.key))
  );

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-12">
        {availableCategories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActive(cat.key)}
            className={`px-5 py-2 text-sm rounded-full transition-all duration-200 ${
              active === cat.key
                ? "bg-purple-600 text-white"
                : "border border-[#222] text-[#777] hover:border-[#444] hover:text-[#ccc]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((work) => (
            <WorkCard
              key={work.id}
              work={work}
              onClick={() => setSelectedWork(work)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 text-[#444]">
          <p className="text-lg">No works in this category.</p>
        </div>
      )}

      {selectedWork && (
        <WorkModal
          work={selectedWork}
          onClose={() => setSelectedWork(null)}
        />
      )}
    </div>
  );
}
