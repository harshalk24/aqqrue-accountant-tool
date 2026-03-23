"use client";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";

export function CTABlock() {
  return (
    <section className="py-20 bg-accent">
      <div className="max-w-7xl mx-auto px-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-accent-light text-sm font-mono mb-4">READY TO CHANGE HOW YOU CLOSE?</p>
          <h2 className="font-display text-5xl text-white mb-6">Ready to close 3 days earlier?</h2>
          <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">Join accounting firms that have already transformed their close process with Aqqrue.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/signup">
              <Button className="bg-white text-accent hover:bg-white/90" size="lg">Book a demo</Button>
            </Link>
            <Link href="/how-it-works">
              <Button className="border-white/30 text-white hover:bg-white/10 bg-transparent border" size="lg">See how it works →</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
