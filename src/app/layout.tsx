import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MPT AI Headquarters | Command Center Swarm",
  description: "Futuristic AI Business Swarm Control Room and Simulation Sandbox for mptanalytics.com",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} h-full dark`}>
      <body className="h-full bg-[#03050d] text-slate-100 flex overflow-hidden">
        {/* Persistent side navigation */}
        <Sidebar />

        {/* Content Shell Viewport */}
        <div className="flex-1 flex flex-col min-w-0 md:pl-64 overflow-hidden pt-16 md:pt-0">
          <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
