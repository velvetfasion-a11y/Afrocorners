import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-jakarta" });
const fraunces = Fraunces({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  title: "AfroCorner – Afrikanska varor, hårvård, mat och skönhet",
  description: "Hårvård, skönhet, mat och ting för hemmet från Afrika. Butik i Fittja och Märsta, leverans i hela Sverige.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv">
      <body className={`${jakarta.variable} ${fraunces.variable} antialiased`}>{children}</body>
    </html>
  );
}
