import type { Metadata } from "next";
import { Orbitron, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RETURNIQ — Full Cyberpunk AI Return Intelligence | ZENITH'26 RT-02",
  description:
    "The Future of Retail Return Intelligence. Explainable, cost-sensitive, multilingual AI platform by UV ENGINEERS (ZE2K26152).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#05030A] text-[#F8F5FF] antialiased font-sans selection:bg-[#FF2BD6]/30 selection:text-[#F8F5FF]">
        {children}
      </body>
    </html>
  );
}
