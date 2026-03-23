"use client";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-md border-b border-[#0f111710]">
      <div className="max-w-7xl mx-auto px-12 h-16 flex items-center justify-between">
        <Link href="/">
          <Image src="/aqqrue-logo.png" alt="Aqqrue" width={96} height={20} className="h-5 w-auto object-contain" priority />
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {["Product","Pricing","How it works","Blog"].map(item => (
            <Link key={item} href={item === "How it works" ? "/how-it-works" : "#"} className="text-sm text-ink-2 hover:text-ink transition-colors">{item}</Link>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login"><Button variant="ghost" size="sm">Log in</Button></Link>
          <Link href="/signup"><Button size="sm">Book a demo</Button></Link>
        </div>
        <button className="md:hidden text-ink-2" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden bg-surface border-t border-[#0f111710] px-12 py-4 flex flex-col gap-4">
          {["Product","Pricing","How it works","Blog"].map(item => (
            <Link key={item} href={item === "How it works" ? "/how-it-works" : "#"} className="text-sm text-ink-2">{item}</Link>
          ))}
          <div className="flex gap-3 pt-2">
            <Link href="/login"><Button variant="secondary" size="sm">Log in</Button></Link>
            <Link href="/signup"><Button size="sm">Book a demo</Button></Link>
          </div>
        </div>
      )}
    </header>
  );
}
