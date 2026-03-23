"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CheckCircle2, AlertCircle, Sparkles } from "lucide-react";

const transactions = [
  { desc: "Client Fee - Henderson Co", amount: "$12,000", status: "matched" },
  { desc: "Office Rent - March", amount: "$8,500", status: "matched" },
  { desc: "Software Subscriptions", amount: "$1,240", status: "matched" },
  { desc: "Unknown Transfer - 03/15", amount: "$2,500", status: "unmatched" },
  { desc: "Payroll - Partners", amount: "$45,000", status: "matched" },
];

export function Hero() {
  return (
    <section className="min-h-screen pt-16 flex items-center">
      <div className="max-w-7xl mx-auto px-12 py-20 grid lg:grid-cols-2 gap-16 items-center w-full">
        {/* Left */}
        <div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-accent-light text-accent text-xs font-mono rounded-full mb-6">
              <Sparkles size={12} /> AI-native accounting co-pilot
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display text-5xl lg:text-6xl text-ink leading-tight mb-6"
          >
            One accountant.<br />An entire team&apos;s capacity.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-ink-2 leading-relaxed mb-8 max-w-lg"
          >
            Aqqrue automates reconciliation, drafts journal entries, chases documents, and writes client commentary — so your team closes books in days, not weeks.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap gap-3"
          >
            <Link href="/signup"><Button size="lg">Book a demo</Button></Link>
            <Link href="/how-it-works"><Button variant="secondary" size="lg">See how it works →</Button></Link>
          </motion.div>
        </div>

        {/* Right — Animated Co-pilot Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-[14px] border border-[#0f111715] p-6 shadow-sm"
        >
          {/* Card header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-mono text-ink-3 mb-1">CLIENT WORKSPACE</p>
              <h3 className="font-semibold text-ink">Meridian Partners LLC</h3>
              <p className="text-sm text-ink-3">March 2025 · Close period</p>
            </div>
            <Badge variant="success">All matched</Badge>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            {[
              { label: "Transactions", value: "30" },
              { label: "Matched", value: "25" },
              { label: "Pending docs", value: "2" },
            ].map((s) => (
              <div key={s.label} className="bg-surface rounded-[10px] p-3 text-center">
                <p className="text-lg font-semibold text-ink">{s.value}</p>
                <p className="text-xs text-ink-3">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Transaction rows */}
          <div className="space-y-2 mb-5">
            <p className="text-xs font-mono text-ink-3 mb-2">RECENT TRANSACTIONS</p>
            {transactions.map((tx, i) => (
              <motion.div
                key={tx.desc}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.4 + i * 0.08 }}
                className={`flex items-center justify-between p-2.5 rounded-[8px] ${tx.status === "unmatched" ? "bg-amber-50" : "bg-surface"}`}
              >
                <div className="flex items-center gap-2">
                  {tx.status === "matched"
                    ? <CheckCircle2 size={14} className="text-accent flex-shrink-0" />
                    : <AlertCircle size={14} className="text-amber-500 flex-shrink-0" />}
                  <span className="text-xs text-ink-2 truncate max-w-[160px]">{tx.desc}</span>
                </div>
                <span className="text-xs font-mono text-ink-2">{tx.amount}</span>
              </motion.div>
            ))}
          </div>

          {/* AI insight */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.9 }}
            className="bg-accent-light rounded-[10px] p-3 flex gap-2"
          >
            <Sparkles size={14} className="text-accent flex-shrink-0 mt-0.5" />
            <p className="text-xs text-accent leading-relaxed">
              <span className="font-semibold">Aqqrue insight:</span> 1 unmatched transaction detected. &quot;Unknown Transfer - 03/15&quot; may relate to vendor advance — review recommended before close.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
