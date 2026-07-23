import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import { MediaItem, parseDescription } from "@/components/Media";
import { getWork } from "@/lib/notion";

export const revalidate = 60;

const CATEGORY_COLORS: Record<string, string> = {
  "3DCG": "text-purple-400 bg-purple-950/40",
  Animation: "text-blue-400 bg-blue-950/40",
  VJ: "text-pink-400 bg-pink-950/40",
  Video: "text-orange-400 bg-orange-950/40",
  Graphic: "text-green-400 bg-green-950/40",
  "3D Print": "text-yellow-400 bg-yellow-950/40",
};

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const work = await getWork(id);

  if (!work) notFound();

  const isVideoCover = work.coverImage?.endsWith(".mp4");

  return (
    <div className="min-h-screen bg-[#050505] text-[#f0f0f0]">
      <Nav />
      <main className="max-w-3xl mx-auto px-6 pt-28 pb-32">
        <Link
          href="/#works"
          className="inline-flex items-center gap-2 text-sm text-[#666] hover:text-white transition-colors mb-8"
        >
          ← Works一覧に戻る
        </Link>

        {/* Cover */}
        <div className="relative aspect-video bg-[#111] rounded-2xl overflow-hidden mb-8">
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
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-[#333]">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Title & meta */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold leading-snug mb-3">
            {work.title}
          </h1>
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

        <div className="space-y-8">
          {work.description && (
            <div>
              <h3 className="text-xs tracking-widest text-[#555] uppercase mb-2">概要</h3>
              <p className="text-sm text-[#aaa] leading-relaxed">
                {parseDescription(work.description)}
              </p>
            </div>
          )}

          {work.credits.length > 0 && (
            <div>
              <h3 className="text-xs tracking-widest text-[#555] uppercase mb-3">クレジット</h3>
              {work.credits
                .filter((c) => c.role === "Team")
                .map((c, i) => (
                  <div key={i} className="mb-3">
                    {c.url ? (
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs px-2.5 py-1 rounded-full border border-[#333] text-[#888] hover:text-white hover:border-[#555] transition-colors"
                      >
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
                {work.credits
                  .filter((c) => c.role !== "Team")
                  .map((c, i) => (
                    <div key={i} className="flex gap-4 text-sm">
                      <dt className="text-[#555] w-28 shrink-0">{c.role}</dt>
                      <dd className="text-[#ccc]">
                        {c.url ? (
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white transition-colors underline underline-offset-2"
                          >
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

          {work.media.length > 0 && (
            <div>
              <h3 className="text-xs tracking-widest text-[#555] uppercase mb-3">メディア</h3>
              <div className="space-y-4">
                {work.media.map((m, i) => (
                  <MediaItem key={i} url={m.url} label={m.label} />
                ))}
              </div>
            </div>
          )}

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
      </main>
    </div>
  );
}
