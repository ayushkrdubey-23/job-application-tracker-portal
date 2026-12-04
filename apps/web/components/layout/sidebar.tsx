"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../../context/auth-context";
import { Button } from "../../components/ui/button";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { name: "Applications", href: "/applications", icon: "briefcase" },
  { name: "Companies", href: "/companies", icon: "company" },
  { name: "Contacts", href: "/contacts", icon: "users" },
  { name: "Tasks", href: "/tasks", icon: "check" },
  { name: "Reminders", href: "/reminders", icon: "calendar" },
  { name: "Analytics", href: "/analytics", icon: "chart" },
  { name: "Settings", href: "/settings", icon: "settings" },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <aside className="fixed h-full w-64 border-r border-slate-200 bg-white flex flex-col z-20">
      <div className="p-6 border-b border-slate-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">JT</span>
          </div>
          <span className="font-bold text-slate-900 hidden sm:inline">JobTrack</span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition
                ${isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}
              `}
            >
              <span className="text-slate-400">{item.icon[0].toUpperCase()}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="mb-3 flex items-center gap-3 px-4">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-semibold text-sm">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
        <Button
          onClick={logout}
          variant="outline"
          size="sm"
          className="w-full text-left"
        >
          Sign out
        </Button>
      </div>
    </aside>
  );
}





