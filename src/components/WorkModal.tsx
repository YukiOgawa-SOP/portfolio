"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { Work } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  "3DCG": "text-purple-400 bg-purple-950/40",
  Animation: "text-blue-400 bg-blue-950/40",
  VJ: "text-pink-400 bg-pink-950/40",
  Video: "text-orange-400 bg-orange-950/40",
  Graphic: "text-green-400 bg-green-950/40",
  "3D Print": "text-yellow-400 bg-yellow-950/40",
};

function getYouTubeId(url: string): string | null {
  const m =
    url.match(/youtube\.com\/watch\?v=([^&]+)/) ??
    url.match(/youtu\.be\/([^?]+)/);
  return m ? m[1] : null;
}

function parseDescription(text: string): React.ReactNode[] {
  const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s]+)/g;
  const result: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;
  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) result.push(text.slice(lastIndex, match.index));
    const href = match[2] ?? match[3];
    const label = match[1] ?? match[3];
    result.push(
      <a key={match.index} href={href} target="_blank" rel="noopener noreferrer"
        className="text-purple-400 hover:text-purple-300 underline underline-offset-2 transition-colors break-all">
        {label}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) result.push(text.slice(lastIndex));
  return result;
}

function getVimeoId(url: string): string | null {
  const m = url.match(/vimeo\.com\/(\d+)/);
  return m ? m[1] : null;
}

function MediaItem({ url }: { url: string }) {
  const youtubeId = getYouTubeId(url);
  if (youtubeId) {
    return (
      <div className="aspect-video w-full">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}`}
          className="w-full h-full rounded-lg"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  const vimeoId = getVimeoId(url);
  if (vimeoId) {
    return (
      <div className="aspect-video w-full">
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1&muted=1`}
          className="w-full h-full rounded-lg"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (/\.(mp4|webm|mov)$/i.test(url)) {
    return (
      <video
        src={url}
        controls
        className="w-full rounded-lg"
      />
    );
  }

  return (
    <div className="relative aspect-video w-full">
      <Image
        src={url}
        alt=""
        fill
        className="object-cover rounded-lg"
        sizes="(max-width: 768px) 100vw, 672px"
      />
    </div>
  );
}

interface Props {
  work: Work;
  onClose: () => void;
}

export default function WorkModal({ work, onClose }: Props) {
  const isVideoCover = work.coverImage?.endsWith(".mp4");

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <div
        className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-[#0d0d0d] border border-[#1c1c1c] rounded-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="sticky top-4 left-full -translate-x-10 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/70 text-white/60 hover:text-white transition-colors"
        >
          ✕
        </button>

        {/* Cover */}
        <div className="relative aspect-video bg-[#111] -mt-8">
          {isVideoCover ? (
            <video
              src={work.coverImage!}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          ) : work.coverImage ? (
            <Image
              src={work.coverImage}
              alt={work.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 672px"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-[#333]">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Title & meta */}
          <div>
            <h2 className="text-xl font-bold text-[#e8e8e8] leading-snug mb-2">
              {work.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {work.categories.map((cat) => (
                <span
                  key={cat}
                  className={`text-xs px-2.5 py-1 rounded-full ${CATEGORY_COLORS[cat] ?? "text-purple-400 bg-purple-950/40"}`}
                >
                  {cat}
                </span>
              ))}
              {work.date && (
                <span className="text-xs text-[#555]">
                  {new Date(work.date).toLocaleDateString("ja-JP", {
                    year: "numeric",
                    month: "long",
                  })}
                </span>
              )}
            </div>
          </div>

          {/* 概要 */}
          {work.description && (
            <div>
              <h3 className="text-xs tracking-widest text-[#555] uppercase mb-2">概要</h3>
              <p className="text-sm text-[#aaa] leading-relaxed">{parseDescription(work.description)}</p>
            </div>
          )}

          {/* クレジット */}
          {work.credits.length > 0 && (
            <div>
              <h3 className="text-xs tracking-widest text-[#555] uppercase mb-3">クレジット</h3>
              {work.credits.filter((c) => c.role === "Team").map((c, i) => (
                <div key={i} className="mb-3">
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-block text-xs px-2.5 py-1 rounded-full border border-[#333] text-[#888] hover:text-white hover:border-[#555] transition-colors">
                      {c.name}
                    </a>
                  ) : (
                    <span className="inline-block text-xs px-2.5 py-1 rounded-full border border-[#333] text-[#888]">
                      {c.name}
                    </span>
                  )}
                </div>
              ))}
              <dl className="space-y-1.5">
                {work.credits.filter((c) => c.role !== "Team").map((c, i) => (
                  <div key={i} className="flex gap-4 text-sm">
                    <dt className="text-[#555] w-28 shrink-0">{c.role}</dt>
                    <dd className="text-[#ccc]">
                      {c.url ? (
                        <a href={c.url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors underline underline-offset-2">
                          {c.name}
                        </a>
                      ) : (
                        c.name
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* メディア */}
          {work.media.length > 0 && (
            <div>
              <h3 className="text-xs tracking-widest text-[#555] uppercase mb-3">メディア</h3>
              <div className="space-y-4">
                {work.media.map((url, i) => (
                  <MediaItem key={i} url={url} />
                ))}
              </div>
            </div>
          )}

          {/* タグ */}
          {work.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {work.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-[#555] bg-[#161616] px-2 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* 外部リンク */}
          {work.url && (
            <a
              href={work.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              外部リンクで見る
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
