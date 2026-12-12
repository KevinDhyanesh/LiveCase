import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Main text font
const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Monospace font, used for numbers
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LiveCase: case interview practice on real Indian companies",
  description:
    "Practise consulting case interviews on the latest public numbers of real Indian companies, with an AI interviewer that pushes back.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // "dark" turns on the dark colour theme for the whole app
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
