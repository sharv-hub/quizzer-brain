import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Quizzer Brain",
  description: "Turn handwritten notes, slides, or text into 3D flashcards, quizzes, and saved packs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <footer className="mt-auto border-t border-violet-200/70 bg-white/55 px-6 py-4 text-center text-sm text-slate-600">
          Built by Sharvesh{" "}
          <Link
            href="/about"
            className="font-semibold text-violet-700 underline-offset-4 hover:underline"
          >
            About
          </Link>
        </footer>
      </body>
    </html>
  );
}

