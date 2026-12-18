import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import { MediaItem, parseDescription } from "@/components/Media";
import { getVJWorks } from "@/lib/notion";
import { Work } from "@/types";

export const revalidate = 60;

const STAGE_OG_IMAGE =
  "https://res.cloudinary.com/df40mjqtw/image/upload/v1785211665/IMG_2833_bk7kqn.png";

export const metadata: Metadata = {
  title: "Yuuki Ogawa | VJ・レーザー演出",
  description:
    "POPYOURS出演実績のあるVJ / CGクリエイター。映像演出・レーザー演出のご依頼・ご相談はこちらから。",
  openGraph: {
    title: "Yuuki Ogawa | VJ・レーザー演出",
    description: "POPYOURS出演実績のあるVJ / CGクリエイター。映像演出・レーザー演出のご依頼はこちらから。",
    type: "website",
    locale: "ja_JP",
    images: [{ url: STAGE_OG_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yuuki Ogawa | VJ・レーザー演出",
    description: "POPYOURS出演実績のあるVJ / CGクリエイター。映像演出・レーザー演出のご依頼はこちらから。",
    images: [STAGE_OG_IMAGE],
  },
};

// POP YOURS 2026 のみを大規模フェス枠として扱う（本人指定）
const MAJOR_IDS = [
  "43a92ccd-859a-8146-9265-fec6ae5cc710", // YSL×EVISU
  "42292ccd-859a-81eb-81ae-cbc638bff031", // POPYOURS GOLDENAGE
  "38a92ccd-859a-80b2-b99a-d6429dd94590", // POPYOURS MIKADO
  "38a92ccd-859a-8055-b412-c6605be796fc", // POPYOURS「I LOVE WAKA」Stage
  "42292ccd-859a-811c-9fc7-d9e69b1cb1e8", // (sic )boy blacknails
];

const MINOR_IDS = [
  "3ab92ccd-859a-803d-a998-f833b245e497", // THE HARVEST Bl3ACH
  "38292ccd-859a-819f-90ea-ea0cb9febb22", // HEYMA & HARLEM 29th Event
  "38292ccd-859a-8170-b04a-dfbca305ad3a", // DIMENSION & IYASAKA
  "38292ccd-859a-816f-b032-feab9b33077d", // 甲田まひる HOMEPARTY VJ
  "3c392ccd-859a-81d5-9ea9-c78ce686fad9", // ICHIRO「Happy」
];

// サムネが非16:9で他と同じcoverだと見切れる実績だけcontain表示にする
const CONTAIN_THUMBNAIL_IDS = [
  "38292ccd-859a-816f-b032-feab9b33077d", // 甲田まひる HOMEPARTY VJ
];

function SectionLabel({ index, title }: { index: string; title: string }) {
  return (
    <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-left mb-10">
      {index}-{title}
    </h2>
  );
}

function FeaturedWork({ work }: { work: Work }) {
  return (
    <article className="border border-[#1c1c1c] rounded-2xl overflow-hidden bg-[#0d0d0d]">
      {work.coverImage && (
        <div className="relative aspect-video bg-[#111]">
          <Image
            src={work.coverImage}
            alt={work.title}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 896px"
          />
        </div>
      )}
      <div className="p-8 md:p-10 space-y-6">
        <div>
          <h3 className="text-2xl md:text-3xl font-bold mb-2">{work.title}</h3>
          {work.date && (
            <p className="text-xs text-[#555]">
              {new Date(work.date).toLocaleDateString("ja-JP", {
                year: "numeric",
                month: "long",
              })}
            </p>
          )}
        </div>

        {work.description && (
          <p className="text-sm md:text-base text-[#aaa] leading-relaxed whitespace-pre-line">
            {parseDescription(work.description)}
          </p>
        )}

        {work.media.some((m) => m.label) ? (
          <div className="space-y-6">
            {work.media.map((m, i) => (
              <MediaItem key={i} url={m.url} label={m.label} />
            ))}
          </div>
        ) : (
          <>
            {work.media.length > 0 && <MediaItem url={work.media[0].url} />}
            {work.media.length > 1 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {work.media.slice(1).map((m, i) => (
                  <a
                    key={m.url}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-400 hover:text-purple-300 underline underline-offset-2"
                  >
                    映像{i + 2}
                  </a>
                ))}
              </div>
            )}
          </>
        )}

        {work.credits.filter((c) => c.role !== "Team").length > 0 && (
          <dl className="space-y-1.5 text-sm pt-4 border-t border-[#1c1c1c]">
            {work.credits
              .filter((c) => c.role !== "Team")
              .map((c, i) => (
                <div key={i} className="flex gap-4">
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
        )}
      </div>
    </article>
  );
}

function CompactWork({ work }: { work: Work }) {
  return (
    <Link
      href={`/works/${work.id}`}
      className="group block border border-[#1c1c1c] rounded-xl overflow-hidden bg-[#0d0d0d] hover:border-[#333] transition-colors"
    >
      {work.coverImage && (
        <div className="relative aspect-video bg-[#111]">
          <Image
            src={work.coverImage}
            alt={work.title}
            fill
            className={`${
              CONTAIN_THUMBNAIL_IDS.includes(work.id) ? "object-contain" : "object-cover"
            } group-hover:scale-[1.03] transition-transform duration-300`}
            sizes="(max-width: 768px) 100vw, 448px"
          />
        </div>
      )}
      <div className="p-5">
        <h3 className="text-base font-bold mb-1 group-hover:text-purple-300 transition-colors">
          {work.title}
        </h3>
        {work.date && (
          <p className="text-xs text-[#555]">
            {new Date(work.date).toLocaleDateString("ja-JP", {
              year: "numeric",
              month: "long",
            })}
          </p>
        )}
      </div>
    </Link>
  );
}

export default async function StagePage() {
  const works = await getVJWorks();
  const byId = (ids: string[]) =>
    ids.map((id) => works.find((w) => w.id === id)).filter((w): w is Work => !!w);

  const major = byId(MAJOR_IDS);
  const minor = byId(MINOR_IDS);

  return (
    <div className="min-h-screen bg-[#050505] text-[#f0f0f0]">
      <div className="max-w-3xl mx-auto px-6 pt-6">
        <Link
          href="/"
          className="text-sm font-bold tracking-[0.2em] text-white hover:text-purple-400 transition-colors"
        >
          YuukiOgawa
        </Link>
      </div>
      <main className="max-w-3xl mx-auto px-6">
        {/* Cover */}
        <header className="pt-8 pb-16">
          <div className="inline-flex items-center gap-3 mb-5">
            <span className="w-8 h-px bg-pink-400" />
            <span className="text-xs tracking-[0.25em] text-pink-400 uppercase">
              VJ / Stage Visual
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            VJ works
          </h1>
          <p className="text-sm md:text-base text-[#c8c8c8] leading-relaxed mb-8 max-w-xl">
            TouchDesignerによるリアルタイム映像演出、Blenderでの3DCG制作、レーザー演出を軸に、
            クラブイベントから大型フェスステージまで、映像・レーザーを組み合わせたステージディレクション、オペレーションを一貫して担当しています。
          </p>

          <p className="text-xs tracking-widest text-[#555] uppercase mb-2">
            Member
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a
              href="https://www.instagram.com/kugtap/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              KUGA
            </a>
            <a
              href="https://www.instagram.com/oga_1110_0120/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              YukiOgawa
            </a>
            <a
              href="https://www.instagram.com/wrrak81/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              Wrrak
            </a>
            <a
              href="https://www.instagram.com/k.g0012/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              KG
            </a>
          </div>
        </header>

        {major.length > 0 && (
          <section className="pb-24">
            <SectionLabel index="01" title="フェス・ステージ実績" />
            <div className="space-y-8">
              {major.map((w) => (
                <FeaturedWork key={w.id} work={w} />
              ))}
            </div>
          </section>
        )}

        {minor.length > 0 && (
          <section className="pb-24">
            <SectionLabel index="02" title="クラブ・イベント実績" />
            <p className="text-sm text-[#c8c8c8] leading-relaxed mb-8 max-w-xl">
              大型フェスのほか、都内を中心としたクラブイベントにもVJ・レーザー演出として継続的に参加。会場の規模やジャンルに合わせて、映像とレーザーを組み合わせた演出を組み立てています。
            </p>
            <div className="grid sm:grid-cols-2 gap-5">
              {minor.map((w) => (
                <CompactWork key={w.id} work={w} />
              ))}
            </div>
          </section>
        )}

        {/* Contact */}
        <section className="pb-32">
          <SectionLabel index="03" title="Contact" />
          <div className="border border-[#1c1c1c] rounded-2xl bg-[#0d0d0d] p-10 md:p-14 text-center">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
              出演・演出のご相談
            </h2>
            <p className="text-sm text-[#aaa] mb-8 max-w-md mx-auto leading-relaxed">
              フェス・イベントでのVJ出演、映像演出のご依頼はお気軽にご連絡ください。
            </p>
            <div className="flex flex-col items-center gap-3">
              <a
                href="mailto:yuuki0120.ogawa@gmail.com"
                className="inline-flex items-center justify-center gap-3 w-full max-w-xs bg-purple-600 hover:bg-purple-500 text-white px-8 py-4 rounded-full transition-colors duration-300 font-medium text-sm"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                yuuki0120.ogawa@gmail.com
              </a>
              <a
                href="mailto:sickonpray@gmail.com"
                className="inline-flex items-center justify-center gap-3 w-full max-w-xs border border-purple-500/60 hover:bg-purple-950/30 text-purple-300 px-8 py-4 rounded-full transition-colors duration-300 font-medium text-sm"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                sickonpray@gmail.com
              </a>
              <a
                href="https://www.instagram.com/theharvest____/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 w-full max-w-xs border border-purple-500/60 hover:bg-purple-950/30 text-purple-300 px-8 py-4 rounded-full transition-colors duration-300 font-medium text-sm"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth={1.5} />
                  <circle cx="12" cy="12" r="4" strokeWidth={1.5} />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
                @theharvest____（Instagram）
              </a>
            </div>

            <Link
              href="/"
              className="inline-block mt-8 pt-6 border-t border-[#1c1c1c] text-base text-[#ccc] hover:text-purple-300 transition-colors"
            >
              CG制作・映像編集など、VJ以外のご相談はこちら →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
