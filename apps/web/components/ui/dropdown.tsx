import * as React from "react";
import { cn } from "@/lib/utils";

interface DropdownTriggerProps {
  children: React.ReactNode;
}

interface DropdownContentProps {
  children: React.ReactNode;
}

export function DropdownTrigger({ children }: DropdownTriggerProps) {
  return <div className="relative inline-block">{children}</div>;
}

export function DropdownContent({ children }: DropdownContentProps) {
  return (
    <div className="absolute z-50 mt-2 w-48 rounded-xl border border-slate-200 bg-white shadow-lg py-2">
      {children}
    </div>
  );
}

export function DropdownItem({
  className,
  onClick,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center rounded-xl px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}






