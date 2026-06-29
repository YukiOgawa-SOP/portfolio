import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Yuuki Ogawa | CG Artist / VJ / Web Creator",
  description:
    "東京を拠点に活動するCGアーティスト・VJ・Webクリエイター、Yuuki Ogawaのポートフォリオ。CG、アニメーション、VJ演出、映像編集、Web制作、3Dプリント制作など。",
  openGraph: {
    title: "Yuuki Ogawa | CG Artist / VJ / Web Creator",
    description: "東京を拠点に活動するCGアーティスト・VJ・Webクリエイター",
    type: "website",
    locale: "ja_JP",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={inter.variable}>
      <body className="bg-[#050505] text-[#f0f0f0] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
