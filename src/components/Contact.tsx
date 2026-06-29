export default function Contact() {
  return (
    <section id="contact" className="py-32 border-t border-white/5">
      {/* Main CTA */}
      <div className="max-w-7xl mx-auto px-6 lg:px-20 text-center">
        <div className="inline-flex items-center gap-3 mb-6">
          <span className="w-8 h-px bg-purple-400" />
          <span className="text-xs tracking-[0.25em] text-purple-400 uppercase">
            Contact
          </span>
          <span className="w-8 h-px bg-purple-400" />
        </div>

        <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
          Let&apos;s Create
          <br />
          <span className="text-gradient">Together.</span>
        </h2>

        <p className="text-[#666] mb-10 max-w-md mx-auto text-lg leading-relaxed">
          お仕事のご依頼・コラボレーションのご提案は
          <br />
          お気軽にご連絡ください。
        </p>

        <a
          href="mailto:yuuki0120.ogawa@gmail.com"
          className="inline-flex items-center gap-3 bg-purple-600 hover:bg-purple-500 text-white px-8 py-4 rounded-full transition-colors duration-300 font-medium text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          yuuki0120.ogawa@gmail.com
        </a>
      </div>

      {/* Footer */}
      <div className="max-w-7xl mx-auto px-6 lg:px-20 mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[#444]">
        <p>© 2024 Yuuki Ogawa. All rights reserved.</p>
        <p>Tokyo, Japan</p>
      </div>
    </section>
  );
}
