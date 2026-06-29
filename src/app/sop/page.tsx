"use client";

import { useState, useEffect } from "react";
import WorkCard from "@/components/WorkCard";
import WorkModal from "@/components/WorkModal";
import { Work } from "@/types";

export default function SopPage() {
  const [works, setWorks] = useState<Work[]>([]);
  const [selectedWork, setSelectedWork] = useState<Work | null>(null);

  useEffect(() => {
    fetch("/api/works")
      .then((r) => r.json())
      .then((data: Work[]) =>
        setWorks(data.filter((w) => w.categories.includes("VJ")))
      );
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-[#e8e8e8]">
      {/* Header */}
      <header className="py-16 px-6 lg:px-20 max-w-7xl mx-auto">
        <div className="inline-flex items-center gap-3 mb-5">
          <span className="w-8 h-px bg-pink-400" />
          <span className="text-xs tracking-[0.25em] text-pink-400 uppercase">
            VJ Works
          </span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
          Sick on Pray
        </h1>
        <p className="text-sm text-[#555]">Visual Jockey collective</p>
      </header>

      {/* Grid */}
      <main className="px-6 lg:px-20 max-w-7xl mx-auto pb-32">
        {works.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {works.map((work) => (
              <WorkCard
                key={work.id}
                work={work}
                onClick={() => setSelectedWork(work)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 text-[#444]">
            <p className="text-lg">Loading...</p>
          </div>
        )}
      </main>

      {selectedWork && (
        <WorkModal
          work={selectedWork}
          onClose={() => setSelectedWork(null)}
        />
      )}
    </div>
  );
}
