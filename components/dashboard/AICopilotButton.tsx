"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { AICopilotPanel } from "./AICopilotPanel";

export function AICopilotButton({ clientId }: { clientId?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-accent hover:bg-accent-mid text-white rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-105 active:scale-95 z-30"
        title="Open AI Co-pilot"
      >
        <Sparkles size={22} />
      </button>
      <AICopilotPanel open={open} onClose={() => setOpen(false)} clientId={clientId} />
    </>
  );
}
