import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { StartupStoryProvider } from "@/components/StartupStoryProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["500", "600", "700"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  weight: ["500", "600", "700"],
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
  title: "RETURNIQ — Intelligent Return Decisions | ZENITH'26 RT-02",
  description:
    "Luxury enterprise AI retail return intelligence platform by UV ENGINEERS (ZE2K26152).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F1F6F4] text-[#20211F] antialiased font-sans selection:bg-[#D9B061]/30 selection:text-[#20211F]">
        <StartupStoryProvider>{children}</StartupStoryProvider>
      </body>
    </html>
  );
}
