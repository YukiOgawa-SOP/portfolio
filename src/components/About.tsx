import Link from "next/link";

const SKILLS = [
  {
    category: "CG & 3D",
    items: ["Blender", "After Effects"],
  },
  {
    category: "VJ & Motion",
    items: ["TouchDesigner"],
  },
  {
    category: "Video Editing",
    items: ["Premiere Pro"],
  },
  {
    category: "3D Print",
    items: ["Fusion 360", "FDM", "Resin", "CAD"],
  },
];

export default function About() {
  return (
    <section id="about" className="py-32 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
          {/* Bio */}
          <div>
            <div className="inline-flex items-center gap-3 mb-6">
              <span className="w-8 h-px bg-purple-400" />
              <span className="text-xs tracking-[0.25em] text-purple-400 uppercase">
                About
              </span>
            </div>
            <h2 className="text-4xl font-bold mb-8">Yuuki Ogawa</h2>
            <div className="space-y-4 text-[#888] leading-relaxed">
              <p>
                東京を拠点に活動するクリエイター。CG・アニメーション・VJ演出・ビデオ編集・Web制作・3Dプリンター制作など、デジタルとフィジカルを横断した幅広い表現を手がける。
              </p>
              <p>
                ライブイベントでのリアルタイムVJ演出から映像制作、インタラクティブなWeb体験、立体造形まで、視覚的なコミュニケーションを多角的なアプローチで探求している。
              </p>
            </div>

            {/* Location badge */}
            <div className="mt-8 inline-flex items-center gap-2 text-sm text-[#666] border border-[#1c1c1c] px-4 py-2 rounded-full">
              <svg className="w-3.5 h-3.5 text-purple-400" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-2.079 3.791-5.044 3.791-8.876C20.04 5.595 16.27 2 12 2S3.96 5.595 3.96 10.447c0 3.832 1.847 6.797 3.791 8.876a19.58 19.58 0 002.684 2.282 16.975 16.975 0 001.144.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
              </svg>
              Tokyo, Japan
            </div>

            <div>
              <Link
                href="/stage"
                className="inline-flex items-center gap-1.5 mt-4 text-sm text-[#666] hover:text-purple-300 transition-colors"
              >
                フェス・イベントでのVJ出演のご依頼はこちら →
              </Link>
            </div>
          </div>

          {/* Skills */}
          <div>
            <div className="inline-flex items-center gap-3 mb-6">
              <span className="w-8 h-px bg-purple-400" />
              <span className="text-xs tracking-[0.25em] text-purple-400 uppercase">
                Skills
              </span>
            </div>
            <div className="space-y-7">
              {SKILLS.map(({ category, items }) => (
                <div key={category}>
                  <p className="text-xs text-[#555] mb-3 tracking-wider uppercase">
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => (
                      <span
                        key={item}
                        className="text-sm text-[#ccc] bg-[#111] border border-[#1c1c1c] px-3.5 py-1.5 rounded-full hover:border-purple-600/40 transition-colors duration-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
