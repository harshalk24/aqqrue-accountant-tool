import type { Metadata } from "next";
import { DM_Serif_Display, Plus_Jakarta_Sans, DM_Mono } from "next/font/google";
import "./globals.css";

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Aqqrue — AI-Native Accounting Co-Pilot",
  description: "One accountant. An entire team's capacity.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${dmSerifDisplay.variable} ${plusJakartaSans.variable} ${dmMono.variable} font-sans bg-surface text-ink antialiased`}>
        {children}
      </body>
    </html>
  );
}
