import Image from "next/image";
import Link from "next/link";
import { WorkSummary } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  "3DCG": "text-purple-400 bg-purple-950/40",
  Animation: "text-blue-400 bg-blue-950/40",
  VJ: "text-pink-400 bg-pink-950/40",
  Video: "text-orange-400 bg-orange-950/40",
  Graphic: "text-green-400 bg-green-950/40",
  "3D Print": "text-yellow-400 bg-yellow-950/40",
};

// サムネが非16:9でobject-coverだと見切れる実績だけcontain表示にする
const CONTAIN_THUMBNAIL_IDS = [
  "38a92ccd-859a-8055-b412-c6605be796fc", // POPYOURS「I LOVE WAKA」Stage
  "38292ccd-859a-812d-b3c2-dd3b8b39e445", // THE HARVEST vol.3
  "38292ccd-859a-81b7-85fb-f58e63c8ee74", // MasatoHayashi「BY Your Side」
  "38292ccd-859a-816f-b032-feab9b33077d", // 甲田まひる「HOMEPARTY」VJ
];

export default function WorkCard({ work }: { work: WorkSummary }) {
  const isContain = CONTAIN_THUMBNAIL_IDS.includes(work.id);
  const cardContent = (
    <div className="group relative h-full flex flex-col bg-[#0d0d0d] border border-[#1c1c1c] rounded-2xl overflow-hidden hover:border-purple-600/40 transition-all duration-400 cursor-pointer">
      {/* Cover image */}
      <div className="relative aspect-video bg-[#111] overflow-hidden">
        {work.coverImage ? (
          <Image
            src={work.coverImage}
            alt={work.title}
            fill
            className={`${isContain ? "object-contain" : "object-cover"} group-hover:scale-105 transition-transform duration-700`}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#111] to-[#0d0d0d]">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 mx-auto border border-[#2a2a2a] rounded-full flex items-center justify-center text-[#333]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-xs text-[#333]">No image</p>
            </div>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-6">
          <p className="text-sm text-white/80 text-center line-clamp-3">
            {work.title}
          </p>
        </div>
      </div>

      {/* Info */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-semibold text-[#e8e8e8] leading-snug line-clamp-1 mb-2">
          {work.title}
        </h3>
        {work.categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {work.categories.map((cat) => (
              <span
                key={cat}
                className={`text-xs px-2.5 py-1 rounded-full ${CATEGORY_COLORS[cat] ?? "text-purple-400 bg-purple-950/40"}`}
              >
                {cat}
              </span>
            ))}
          </div>
        )}
        {work.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {work.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="text-xs text-[#555] bg-[#161616] px-2 py-0.5 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {work.date && (
          <p className="text-xs text-[#444] mt-auto pt-3">
            {new Date(work.date).toLocaleDateString("ja-JP", {
              year: "numeric",
              month: "long",
            })}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <Link href={`/works/${work.id}`} className="h-full block">
      {cardContent}
    </Link>
  );
}
