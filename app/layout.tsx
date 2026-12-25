import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Fractal Abyss Sanctum — 深渊分形井",
    template: "%s · Fractal Abyss Sanctum",
  },
  description:
    "A post-human mathematical sanctum: a recursive fractal abyss well, the Mandelbrot ↔ Logistic 3D morph manifold, and five obsidian knowledge shards.",
  applicationName: "Fractal Abyss Sanctum",
  keywords: [
    "Mandelbrot",
    "Logistic Map",
    "Euler Identity",
    "Black-Scholes-Merton",
    "Arbitrage Pricing Theory",
    "Transformer",
    "Mathematics",
    "Three.js",
  ],
};

export const viewport: Viewport = {
  themeColor: "#030508",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jetbrainsMono.variable} h-full bg-[#030508] antialiased`}
    >
      <body className="h-full overflow-hidden bg-[#030508] text-[#E6EEF8]">
        {children}
      </body>
    </html>
  );
}
