"use client";
import { useState, useRef, useEffect } from "react";
import { X, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const suggestedPrompts = [
  "Summarise this client's close status",
  "Draft a variance note for rent expense",
  "What transactions are still unmatched?",
  "Write a client update email",
];

interface AICopilotPanelProps {
  open: boolean;
  onClose: () => void;
  clientId?: string;
}

export function AICopilotPanel({ open, onClose, clientId }: AICopilotPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || loading) return;
    const userMsg: Message = { role: "user", content };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          clientId,
        }),
      });

      if (!res.ok) throw new Error("Failed");
      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let assistantContent = "";
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        assistantContent += chunk;
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: assistantContent };
          return updated;
        });
      }
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      sendMessage(input);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink/20 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-[400px] bg-white border-l border-[#0f111715] z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#0f111710]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-accent rounded-lg flex items-center justify-center">
                  <Sparkles size={14} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Aqqrue AI</p>
                  <p className="text-xs text-ink-3">Accounting co-pilot</p>
                </div>
              </div>
              <button onClick={onClose} className="text-ink-3 hover:text-ink transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {messages.length === 0 ? (
                <div>
                  <p className="text-sm text-ink-3 mb-4">Ask anything about your clients, reconciliations, or journal entries.</p>
                  <div className="space-y-2">
                    {suggestedPrompts.map(p => (
                      <button
                        key={p}
                        onClick={() => sendMessage(p)}
                        className="w-full text-left px-3 py-2.5 bg-surface hover:bg-surface-2 rounded-[10px] text-sm text-ink-2 transition-colors border border-[#0f111710]"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m, i) => (
                  <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                    <div className={cn(
                      "max-w-[85%] px-3.5 py-2.5 rounded-[12px] text-sm leading-relaxed",
                      m.role === "user"
                        ? "bg-accent text-white rounded-br-[4px]"
                        : "bg-surface text-ink-2 rounded-bl-[4px]"
                    )}>
                      {m.content || (loading && i === messages.length - 1 ? (
                        <span className="inline-flex gap-1">
                          <span className="w-1.5 h-1.5 bg-ink-3 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <span className="w-1.5 h-1.5 bg-ink-3 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="w-1.5 h-1.5 bg-ink-3 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </span>
                      ) : "")}
                    </div>
                  </div>
                ))
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="px-5 py-4 border-t border-[#0f111710]">
              <div className="flex gap-2 items-end">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Aqqrue..."
                  rows={1}
                  className="flex-1 px-3 py-2.5 bg-surface border border-[#0f111720] rounded-[10px] text-sm text-ink placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                  style={{ maxHeight: "120px" }}
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || loading}
                  className="w-9 h-9 bg-accent hover:bg-accent-mid disabled:opacity-40 text-white rounded-[10px] flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <Send size={15} />
                </button>
              </div>
              <p className="text-xs text-ink-3 mt-1.5">⌘↵ to send</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
