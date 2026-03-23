"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import {
  LayoutDashboard, Users, RefreshCw, BookOpen,
  FolderOpen, BarChart2, LogOut, Zap, Receipt, PieChart
} from "lucide-react";

const nav = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Clients", href: "/dashboard/clients", icon: Users },
  { label: "Reconcile", href: "/dashboard/reconcile", icon: RefreshCw },
  { label: "Journal Entries", href: "/dashboard/journal", icon: BookOpen },
  { label: "Documents", href: "/dashboard/documents", icon: FolderOpen },
  { label: "Reports", href: "/dashboard/reports", icon: BarChart2 },
  // New features
  { label: "Smart Entry", href: "/dashboard/smart-entry", icon: Zap },
  { label: "Invoice Hub", href: "/dashboard/invoices", icon: Receipt },
  { label: "MIS Reports", href: "/dashboard/mis", icon: PieChart },
];

interface SidebarProps {
  user: { name?: string | null; email?: string | null };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 bg-white border-r border-[#0f111710] flex flex-col z-40">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-[#0f111710]">
        <Link href="/dashboard">
          <Image
            src="/aqqrue-logo.png"
            alt="Aqqrue"
            width={96}
            height={20}
            className="h-5 w-auto object-contain dark:invert"
            priority
          />
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {nav.map((item, index) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <div key={item.href}>
              {index === 6 && (
                <div className="mt-3 mb-2 px-3">
                  <p className="text-[10px] font-mono text-ink-3 uppercase tracking-wider">AI Features</p>
                </div>
              )}
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm transition-colors",
                  active
                    ? "bg-accent-light text-accent font-medium"
                    : "text-ink-2 hover:bg-surface hover:text-ink"
                )}
              >
                <item.icon size={17} />
                {item.label}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-[#0f111710]">
        <div className="flex items-center gap-3 px-3 py-2 rounded-[10px] hover:bg-surface transition-colors">
          <div className="w-8 h-8 rounded-full bg-accent-light flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-mono font-medium text-accent">
              {user.name?.[0]?.toUpperCase() ?? "U"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink truncate">{user.name ?? "User"}</p>
            <p className="text-xs text-ink-3 truncate">{user.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-ink-3 hover:text-ink transition-colors flex-shrink-0"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
