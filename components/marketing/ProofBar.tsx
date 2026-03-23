"use client";
import { motion } from "framer-motion";

const stats = [
  { value: "3×", label: "more clients per staff" },
  { value: "40%", label: "faster close" },
  { value: "80%", label: "less doc chasing" },
  { value: "$0", label: "extra headcount" },
];

export function ProofBar() {
  return (
    <section className="bg-white border-y border-[#0f111710] py-12">
      <div className="max-w-7xl mx-auto px-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.value}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="text-center"
            >
              <p className="font-display text-4xl text-accent mb-1">{s.value}</p>
              <p className="text-sm text-ink-3">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
