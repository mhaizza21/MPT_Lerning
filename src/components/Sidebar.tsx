"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Cpu, Network, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { name: "HQ Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Agent Swarm Roster", path: "/agents", icon: Users },
    { name: "CEO Command Room", path: "/rooms/ceo", icon: Cpu },
    { name: "Marketing Room", path: "/rooms/marketing", icon: Network },
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="flex items-center justify-between h-16 px-6 border-b border-cyan-500/15 bg-slate-950/80 backdrop-blur-md md:hidden fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded border border-cyan-500 flex items-center justify-center bg-cyan-950/20 shadow-[0_0_8px_rgba(0,240,255,0.3)]">
            <span className="font-extrabold text-cyan-400 text-xs">MPT</span>
          </div>
          <span className="font-bold tracking-wider text-sm text-white font-outfit">AI HEADQUARTERS</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-cyan-400 hover:text-cyan-300"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Sidebar / Mobile Overlay Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-cyan-500/15 bg-slate-950/95 md:bg-slate-950/80 backdrop-blur-md transition-transform duration-300 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } pt-16 md:pt-0`}
      >
        <div className="flex flex-col h-full justify-between p-6">
          <div className="space-y-6">
            {/* Brand Header for Desktop */}
            <div className="hidden md:flex items-center gap-3 py-2 border-b border-cyan-500/10 mb-4">
              <div className="w-10 h-10 rounded-lg border-2 border-cyan-500 flex items-center justify-center bg-cyan-950/30 shadow-[0_0_15px_rgba(0,240,255,0.4)]">
                <span className="font-black text-cyan-400 font-outfit text-sm">MPT</span>
              </div>
              <div>
                <p className="text-[10px] font-black text-cyan-400 tracking-[0.2em] font-outfit uppercase">Command Center</p>
                <h2 className="text-sm font-bold tracking-tight text-white font-outfit">AI Headquarters</h2>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-2">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    href={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold tracking-wide transition-all ${
                      isActive
                        ? "text-slate-950 bg-gradient-to-r from-cyan-400 to-emerald-400 shadow-[0_0_15px_rgba(0,240,255,0.25)]"
                        : "text-slate-400 hover:text-white hover:bg-slate-900/60 hover:border-slate-800 border border-transparent"
                    }`}
                  >
                    <Icon size={18} />
                    <span className="font-outfit">{link.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* System Status Indicators */}
          <div className="border-t border-cyan-500/10 pt-4 space-y-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500 font-semibold uppercase font-outfit tracking-wider">Swarm Sync</span>
              <span className="text-emerald-400 font-bold font-outfit">98% Signal</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500 font-semibold uppercase font-outfit tracking-wider">Latency</span>
              <span className="text-cyan-400 font-bold font-outfit">8ms</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-emerald-400 bg-emerald-950/20 border border-emerald-500/20 p-2 rounded">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]"></span>
              <span className="font-bold tracking-wide uppercase font-outfit">Swarm Telemetry Live</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden backdrop-blur-sm"
        ></div>
      )}
    </>
  );
}
