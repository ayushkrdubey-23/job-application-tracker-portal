"use client";

import { useAuth } from "../../context/auth-context";
import { Button } from "../../components/ui/button";
import { DropdownTrigger, DropdownContent, DropdownItem } from "../../components/ui/dropdown";

export function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-4">
          <button className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 md:hidden">
            Ã¢ËœÂ°
          </button>
          <div className="hidden md:flex items-center gap-4">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400">Ã°Å¸â€Â</span>
              <input
                type="text"
                placeholder="Search applications..."
                className="w-64 h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="relative rounded-xl p-1.5 text-slate-500 hover:bg-slate-100">
            Ã°Å¸â€â€
          </button>

          <DropdownTrigger>
            <button className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100">
              <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px]">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              {user?.firstName}
              Ã¢â€“Â¾
            </button>
            <DropdownContent>
              <DropdownItem onClick={logout}>Sign out</DropdownItem>
            </DropdownContent>
          </DropdownTrigger>
        </div>
      </div>
    </header>
  );
}





