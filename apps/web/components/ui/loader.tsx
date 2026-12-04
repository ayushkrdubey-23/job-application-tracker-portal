import * as React from "react";
import { cn } from "@/lib/utils";

interface LoaderProps {
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function Loader({ size = "default", className }: LoaderProps) {
  const sizes = {
    sm: "w-4 h-4",
    default: "w-6 h-6",
    lg: "w-8 h-8",
  };

  return (
    <div
      className={cn("flex items-center justify-center", className)}
    >
      <div className={cn(sizes[size], "rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin")} />
    </div>
  );
}






