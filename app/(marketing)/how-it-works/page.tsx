"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CheckCircle2, AlertCircle, Sparkles, Check } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Connect your GL",
    description: "Link your general ledger in minutes. Aqqrue connects to QuickBooks, Xero, and Sage via secure API.",
    mockup: <IntegrationsMockup />,
  },
  {
    number: "02",
    title: "Aqqrue reconciles overnight",
    description: "While your team sleeps, Aqqrue matches transactions and surfaces exceptions with context.",
    mockup: <ReconcileMockup />,
  },
  {
    number: "03",
    title: "Review, don't rebuild",
    description: "AI-drafted journal entries come with full reasoning. One click to post, or edit with context.",
    mockup: <JournalMockup />,
  },
  {
    number: "04",
    title: "Deliver to your client",
    description: "Approve AI-drafted variance notes and send polished commentary to clients in seconds.",
    mockup: <CommentaryMockup />,
  },
];

function IntegrationsMockup() {
  const integrations = [
    { name: "QuickBooks", status: "Connected", color: "bg-green-500" },
    { name: "Xero", status: "Connected", color: "bg-blue-500" },
    { name: "Sage", status: "Not connected", color: "bg-gray-300" },
  ];
  return (
    <div className="bg-white rounded-[14px] border border-[#0f111715] p-6">
      <p className="text-xs font-mono text-ink-3 mb-4">INTEGRATIONS</p>
      <div className="space-y-3">
        {integrations.map(i => (
          <div key={i.name} className="flex items-center justify-between p-3 bg-surface rounded-[10px]">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg ${i.color} flex items-center justify-center`}>
                <span className="text-white text-xs font-bold">{i.name[0]}</span>
              </div>
              <span className="text-sm font-medium text-ink">{i.name}</span>
            </div>
            <Badge variant={i.status === "Connected" ? "success" : "default"}>{i.status}</Badge>
          </div>
        ))}
      </div>
      <button className="mt-4 w-full py-2 border-2 border-dashed border-[#0f111720] rounded-[10px] text-sm text-ink-3 hover:border-accent hover:text-accent transition-colors">
        + Add integration
      </button>
    </div>
  );
}

function ReconcileMockup() {
  const txns = [
    { desc: "Client Fee - Henderson Co", amount: "$12,000", status: "matched" },
    { desc: "Office Rent - March", amount: "$8,500", status: "matched" },
    { desc: "Unknown Transfer", amount: "$2,500", status: "unmatched" },
    { desc: "Software Subscriptions", amount: "$1,240", status: "matched" },
  ];
  return (
    <div className="bg-white rounded-[14px] border border-[#0f111715] p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-mono text-ink-3">RECONCILIATION · MARCH 2025</p>
        <Badge variant="warning">1 exception</Badge>
      </div>
      <div className="space-y-2">
        {txns.map(tx => (
          <div key={tx.desc} className={`flex items-center justify-between p-2.5 rounded-[8px] ${tx.status === "unmatched" ? "bg-amber-50 border border-amber-100" : "bg-surface"}`}>
            <div className="flex items-center gap-2">
              {tx.status === "matched" ? <CheckCircle2 size={14} className="text-accent" /> : <AlertCircle size={14} className="text-amber-500" />}
              <span className="text-xs text-ink-2">{tx.desc}</span>
            </div>
            <span className="text-xs font-mono text-ink-2">{tx.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function JournalMockup() {
  return (
    <div className="bg-white rounded-[14px] border border-[#0f111715] p-6">
      <p className="text-xs font-mono text-ink-3 mb-4">JOURNAL ENTRY DRAFT</p>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-surface rounded-[8px] p-3">
          <p className="text-xs text-ink-3 mb-1">DEBIT</p>
          <p className="text-sm font-medium text-ink">Accrued Expenses</p>
          <p className="text-sm font-mono text-accent">$8,500</p>
        </div>
        <div className="bg-surface rounded-[8px] p-3">
          <p className="text-xs text-ink-3 mb-1">CREDIT</p>
          <p className="text-sm font-medium text-ink">Accounts Payable</p>
          <p className="text-sm font-mono text-accent">$8,500</p>
        </div>
      </div>
      <div className="bg-accent-light rounded-[8px] p-3 mb-4">
        <div className="flex items-start gap-2">
          <Sparkles size={12} className="text-accent mt-0.5 flex-shrink-0" />
          <p className="text-xs text-accent leading-relaxed">Rent expense consistent with prior months ($8,500/mo). Invoice typically arrives on the 5th. Accrual recommended.</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button className="flex-1 py-2 bg-accent text-white text-xs rounded-[8px] font-medium">Post entry</button>
        <button className="flex-1 py-2 bg-surface text-ink-2 text-xs rounded-[8px] font-medium border border-[#0f111715]">Edit</button>
      </div>
    </div>
  );
}

function CommentaryMockup() {
  return (
    <div className="bg-white rounded-[14px] border border-[#0f111715] p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-mono text-ink-3">CLIENT COMMENTARY · MARCH 2025</p>
        <button className="flex items-center gap-1 text-xs text-accent">
          <Sparkles size={11} /> Regenerate
        </button>
      </div>
      <div className="bg-surface rounded-[10px] p-4 mb-4 text-sm text-ink-2 leading-relaxed border border-[#0f111715]">
        Revenue for March totalled $84,200, up 12% versus February driven by new client onboarding. Operating expenses remained stable at $67,455. Net income of $16,745 represents a margin of 19.9%, consistent with Q1 targets...
      </div>
      <button className="w-full py-2.5 bg-accent text-white text-sm rounded-[10px] font-medium flex items-center justify-center gap-2">
        <Check size={14} /> Approve &amp; send
      </button>
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="pt-16">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-12 pt-20 pb-12">
        <p className="text-xs font-mono text-ink-3 mb-3">HOW IT WORKS</p>
        <h1 className="font-display text-5xl text-ink mb-4">From chaos to close<br />in four steps</h1>
        <p className="text-lg text-ink-2 max-w-xl">Aqqrue fits into your existing workflow. No new systems, no retraining, no disruption.</p>
      </div>

      {/* Steps */}
      <div className="max-w-7xl mx-auto px-12 pb-20">
        {steps.map((step, i) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="grid lg:grid-cols-2 gap-16 items-center py-16 border-t border-[#0f111710] first:border-0"
          >
            <div className={i % 2 === 1 ? "lg:order-2" : ""}>
              <div className="flex items-center gap-3 mb-4">
                <span className="font-mono text-4xl font-bold text-accent-light">{step.number}</span>
              </div>
              <h2 className="font-display text-3xl text-ink mb-4">{step.title}</h2>
              <p className="text-ink-2 leading-relaxed text-lg">{step.description}</p>
            </div>
            <div className={i % 2 === 1 ? "lg:order-1" : ""}>
              {step.mockup}
            </div>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <div className="bg-accent-light py-16">
        <div className="max-w-7xl mx-auto px-12 text-center">
          <h2 className="font-display text-4xl text-ink mb-4">Start your first close with Aqqrue</h2>
          <p className="text-ink-2 mb-6">Set up takes 10 minutes. Your first automated close is this month.</p>
          <div className="flex justify-center gap-3">
            <Link href="/signup"><Button size="lg">Get started free</Button></Link>
            <Link href="/dashboard"><Button variant="secondary" size="lg">View dashboard</Button></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
