const ROLES = ["CG Artist", "VJ", "Animator", "Web Creator", "3D Creator"];

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 bg-grid" />

      {/* Purple glow */}
      <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-purple-600 rounded-full blur-[160px] animate-glow pointer-events-none" />
      <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-violet-800 rounded-full blur-[120px] animate-glow pointer-events-none" style={{ animationDelay: "5s" }} />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-20 py-32 w-full">
        {/* Location tag */}
        <div className="animate-fade-up inline-flex items-center gap-3 mb-8">
          <span className="w-8 h-px bg-purple-400" />
          <span className="text-xs tracking-[0.25em] text-purple-400 uppercase">
            Tokyo, Japan
          </span>
        </div>

        {/* Name */}
        <h1 className="animate-fade-up animate-fade-up-delay-1 text-[clamp(4rem,12vw,10rem)] font-black tracking-tighter text-white leading-[0.9] mb-8">
          YUUKI
          <br />
          <span className="text-gradient">OGAWA</span>
        </h1>

        {/* Roles */}
        <div className="animate-fade-up animate-fade-up-delay-2 flex flex-wrap gap-2 mb-12">
          {ROLES.map((role) => (
            <span
              key={role}
              className="text-sm text-[#888] border border-[#2a2a2a] px-4 py-1.5 rounded-full hover:border-purple-600/50 hover:text-white transition-all duration-300"
            >
              {role}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div className="animate-fade-up animate-fade-up-delay-3">
          <a
            href="#works"
            className="inline-flex items-center gap-3 text-sm text-white border border-white/15 px-7 py-3.5 rounded-full hover:bg-white/5 hover:border-white/30 transition-all duration-300"
          >
            View Works
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
        <span className="text-[10px] tracking-[0.3em] text-[#444] uppercase">
          Scroll
        </span>
        <div className="w-px h-14 bg-gradient-to-b from-[#444] to-transparent" />
      </div>
    </section>
  );
}
