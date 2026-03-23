import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("bg-white border border-[#0f111715] rounded-[12px] p-6", className)}
      {...props}
    >
      {children}
    </div>
  );
}
