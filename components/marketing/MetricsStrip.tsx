"use client";
import { motion } from "framer-motion";

const metrics = [
  { value: "12,000+", label: "Journal entries drafted", sub: "with AI reasoning" },
  { value: "94%", label: "Auto-match rate", sub: "across all transaction types" },
  { value: "3.2 days", label: "Average close time", sub: "down from 8.4 days" },
];

export function MetricsStrip() {
  return (
    <section className="bg-ink py-20">
      <div className="max-w-7xl mx-auto px-12">
        <div className="grid md:grid-cols-3 gap-12">
          {metrics.map((m, i) => (
            <motion.div
              key={m.value}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="text-center"
            >
              <p className="font-display text-5xl text-white mb-2">{m.value}</p>
              <p className="text-accent-light text-base font-medium mb-1">{m.label}</p>
              <p className="text-ink-3 text-sm">{m.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
