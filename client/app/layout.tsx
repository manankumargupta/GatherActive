import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppHeader } from "@/components/AppHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GatherActive · Campus Events, Squads & FastPass",
  description: "The next-gen event discovery, team formation, and QR check-in platform for college students.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#080c14] text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl animate-float"></div>
          <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl animate-float-delayed"></div>
          <div className="absolute -bottom-40 left-1/3 w-[30rem] h-[30rem] bg-cyan-600/10 rounded-full blur-3xl"></div>
          <div className="absolute inset-0 bg-grid-cyber pointer-events-none opacity-40"></div>
        </div>

        <div className="relative z-10 flex flex-col min-h-screen">
          <AppHeader />
          <div className="flex-1">
            {children}
          </div>
          
          <footer className="border-t border-white/5 bg-slate-950/40 backdrop-blur-md py-8 px-6 text-center text-xs text-slate-500">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                  GatherActive
                </span>
                <span className="text-slate-600">|</span>
                <span>Campus Life & Squad Events</span>
              </div>
              <p className="text-slate-500">
                Built for students, fests, hackathons & clubs. Instant QR FastPass enabled.
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}