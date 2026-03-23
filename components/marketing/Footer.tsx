import Link from "next/link";

const links = {
  Product: ["Features", "Pricing", "Changelog", "Roadmap"],
  Company: ["About", "Blog", "Careers", "Press"],
  Legal: ["Privacy", "Terms", "Security", "Cookies"],
};

export function Footer() {
  return (
    <footer className="bg-ink text-white py-16">
      <div className="max-w-7xl mx-auto px-12">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div>
            <p className="font-display text-2xl mb-3">Aqqrue</p>
            <p className="text-ink-3 text-sm leading-relaxed">AI-native accounting co-pilot for public accounting firms.</p>
          </div>
          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <p className="text-xs font-mono text-ink-3 mb-4">{section.toUpperCase()}</p>
              <ul className="space-y-2">
                {items.map(item => (
                  <li key={item}>
                    <Link href="#" className="text-sm text-white/60 hover:text-white transition-colors">{item}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-xs text-white/40">© 2025 Aqqrue. All rights reserved.</p>
          <p className="text-xs text-white/40">Built for accounting firms that want to do more with less.</p>
        </div>
      </div>
    </footer>
  );
}
