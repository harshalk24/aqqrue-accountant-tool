"use client";
import { motion } from "framer-motion";

const testimonials = [
  {
    quote: "We used to spend two weeks closing every month. With Aqqrue, it's five days. The journal entry drafting alone saved us 20 hours per close.",
    name: "Sarah Chen",
    title: "Partner, Whitmore & Associates",
    initials: "SC",
  },
  {
    quote: "The document chase automation is remarkable. Clients actually get their stuff in on time now because the reminders are personalised and persistent.",
    name: "Marcus Rivera",
    title: "Manager, Delaney Financial Group",
    initials: "MR",
  },
  {
    quote: "I was sceptical about AI in accounting. After 3 months, I can't imagine doing reconciliation any other way. The reasoning behind each match is what sold me.",
    name: "Priya Nair",
    title: "Senior Associate, Patel & Okonkwo LLP",
    initials: "PN",
  },
];

export function Testimonials() {
  return (
    <section className="py-20 bg-surface-2">
      <div className="max-w-7xl mx-auto px-12">
        <div className="mb-12 text-center">
          <p className="text-xs font-mono text-ink-3 mb-2">WHAT FIRMS ARE SAYING</p>
          <h2 className="font-display text-4xl text-ink">Trusted by accounting teams</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="bg-white rounded-[14px] border border-[#0f111715] p-6"
            >
              <p className="text-sm text-ink-2 leading-relaxed mb-6">&quot;{t.quote}&quot;</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-accent-light flex items-center justify-center">
                  <span className="text-xs font-mono font-medium text-accent">{t.initials}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">{t.name}</p>
                  <p className="text-xs text-ink-3">{t.title}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
