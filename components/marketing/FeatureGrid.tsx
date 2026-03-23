"use client";
import { motion } from "framer-motion";
import { RefreshCw, FileText, BookOpen, MessageSquare } from "lucide-react";

const features = [
  {
    icon: RefreshCw,
    title: "AI Reconciliation",
    description: "Aqqrue matches transactions automatically overnight. Exceptions are flagged with context, not just highlighted.",
    accent: false,
  },
  {
    icon: FileText,
    title: "Doc Chase Automation",
    description: "Automatically track which documents have arrived and send personalised reminders to clients — without a single email written by hand.",
    accent: true,
  },
  {
    icon: BookOpen,
    title: "Journal Entry Drafting",
    description: "AI drafts accruals, reclassifications, and adjusting entries with full reasoning. You review, not rebuild.",
    accent: false,
  },
  {
    icon: MessageSquare,
    title: "Client Commentary",
    description: "Aqqrue drafts variance analysis and month-end commentary in your firm's voice. Approve and send in seconds.",
    accent: false,
  },
];

export function FeatureGrid() {
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-12">
        <div className="mb-12">
          <p className="text-xs font-mono text-ink-3 mb-2">WHAT AQQRUE DOES</p>
          <h2 className="font-display text-4xl text-ink">Built for the close cycle</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={`rounded-[14px] border p-8 ${f.accent ? "bg-accent border-accent text-white" : "bg-white border-[#0f111715]"}`}
            >
              <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center mb-5 ${f.accent ? "bg-white/10" : "bg-surface"}`}>
                <f.icon size={20} className={f.accent ? "text-white" : "text-accent"} />
              </div>
              <h3 className={`font-semibold text-lg mb-2 ${f.accent ? "text-white" : "text-ink"}`}>{f.title}</h3>
              <p className={`text-sm leading-relaxed ${f.accent ? "text-white/80" : "text-ink-2"}`}>{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
