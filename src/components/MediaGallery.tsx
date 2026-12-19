"use client";

import { useRef, useState } from "react";
import { MediaItem, getYouTubeId } from "@/components/Media";

type Entry = { url: string; label: string | null };

export function MediaGallery({ media }: { media: Entry[] }) {
  const [i, setI] = useState(0);
  const touchX = useRef<number | null>(null);
  if (media.length === 0) return null;
  if (media.length === 1) return <MediaItem url={media[0].url} label={media[0].label} />;

  const n = media.length;
  const go = (k: number) => setI(((k % n) + n) % n);

  return (
    <div
      className="space-y-3"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      <MediaItem key={media[i].url} url={media[i].url} label={media[i].label} />

      <div className="flex items-center justify-between text-xs text-[#888]">
        <button
          type="button"
          onClick={() => go(i - 1)}
          aria-label="前の映像"
          className="px-3 py-1.5 rounded-full border border-[#2a2a2a] hover:border-purple-500 hover:text-purple-300 transition-colors"
        >
          ←
        </button>
        <span className="tracking-widest">
          {i + 1} / {n}
        </span>
        <button
          type="button"
          onClick={() => go(i + 1)}
          aria-label="次の映像"
          className="px-3 py-1.5 rounded-full border border-[#2a2a2a] hover:border-purple-500 hover:text-purple-300 transition-colors"
        >
          →
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 snap-x">
        {media.map((m, k) => {
          const id = getYouTubeId(m.url);
          return (
            <button
              key={m.url}
              type="button"
              onClick={() => setI(k)}
              aria-label={m.label ?? `映像${k + 1}`}
              className={`shrink-0 snap-start w-24 aspect-video rounded-md overflow-hidden border-2 transition-colors bg-[#111] text-[10px] text-[#888] ${
                k === i ? "border-purple-500" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              {id ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`https://img.youtube.com/vi/${id}/mqdefault.jpg`}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="flex items-center justify-center w-full h-full">{k + 1}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
