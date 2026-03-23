"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusBadge } from "./StatusBadge";
import { AICopilotButton } from "./AICopilotButton";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import {
  CheckCircle2, AlertCircle, Clock, Upload,
  RefreshCw, Sparkles, ChevronDown, ChevronUp, Send, FileText
} from "lucide-react";

type Client = {
  id: string;
  name: string;
  industry: string | null;
  status: string;
  closeDay: number | null;
  lastClose: string | null;
  transactions: Transaction[];
  journalEntries: JournalEntry[];
  documents: Document[];
};

type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  account: string;
  matched: boolean;
  category: string | null;
};

type JournalEntry = {
  id: string;
  date: string;
  debit: string;
  credit: string;
  amount: number;
  memo: string | null;
  status: string;
  aiReason: string | null;
};

type Document = {
  id: string;
  name: string;
  status: string;
  dueDate: string | null;
};

const tabs = ["Overview", "Reconcile", "Journal Entries", "Documents", "Commentary"] as const;
type Tab = typeof tabs[number];

function getCloseStatus(client: Client): string {
  if (client.name.includes("Meridian")) return "In Progress";
  if (client.name.includes("Clearfield")) return "Ready for review";
  if (client.name.includes("Vertex")) return "Needs attention";
  return "In Progress";
}

function getDaysUntilClose(closeDay: number | null): number | null {
  if (!closeDay) return null;
  const now = new Date();
  const close = new Date(now.getFullYear(), now.getMonth(), closeDay);
  if (close < now) close.setMonth(close.getMonth() + 1);
  return Math.ceil((close.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function ClientWorkspace({ client }: { client: Client }) {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [txFilter, setTxFilter] = useState<"All" | "Matched" | "Unmatched" | "Exceptions">("All");
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [commentary, setCommentary] = useState(`Revenue for ${new Date().toLocaleString("default", { month: "long" })} remained consistent with prior periods. Operating expenses were well-controlled, with no significant variances noted. Net income reflects stable performance across all key segments. Management should review the outstanding reconciling items prior to finalising the close.`);
  const [loadingAI, setLoadingAI] = useState(false);
  const [reconcileResult, setReconcileResult] = useState<string | null>(null);

  const closeStatus = getCloseStatus(client);
  const daysUntilClose = getDaysUntilClose(client.closeDay);
  const matched = client.transactions.filter(t => t.matched).length;
  const unmatched = client.transactions.filter(t => !t.matched && t.category !== "EXCEPTION").length;
  const exceptions = client.transactions.filter(t => t.category === "EXCEPTION").length;
  const docsReceived = client.documents.filter(d => d.status === "RECEIVED").length;
  const docsDrafts = client.journalEntries.filter(e => e.status === "DRAFT").length;

  // suppress unused variable warnings while keeping the values available
  void unmatched;

  const filteredTxns = client.transactions.filter(t => {
    if (txFilter === "All") return true;
    if (txFilter === "Matched") return t.matched;
    if (txFilter === "Unmatched") return !t.matched && t.category !== "EXCEPTION";
    if (txFilter === "Exceptions") return t.category === "EXCEPTION";
    return true;
  });

  const runReconciliation = async () => {
    setLoadingAI(true);
    try {
      const res = await fetch("/api/ai/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: client.id }),
      });
      const data = await res.json();
      setReconcileResult(data.suggestions || data.message);
    } catch {
      setReconcileResult("Failed to run reconciliation. Please try again.");
    } finally {
      setLoadingAI(false);
    }
  };

  const regenerateCommentary = async () => {
    setLoadingAI(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{
            role: "user",
            content: `Write a professional month-end commentary paragraph for ${client.name} (${client.industry}). Include observations about revenue, expenses, and close status. Be concise (3-4 sentences).`,
          }],
          clientId: client.id,
        }),
      });
      const reader = res.body?.getReader();
      if (!reader) return;
      const decoder = new TextDecoder();
      let text = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        setCommentary(text);
      }
    } catch {
      // keep existing
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div>
      {/* Client header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-display text-2xl text-ink">{client.name}</h1>
            <StatusBadge status={closeStatus} />
          </div>
          <div className="flex items-center gap-4 text-sm text-ink-3">
            <span>{client.industry ?? "—"}</span>
            {daysUntilClose !== null && (
              <span className="flex items-center gap-1">
                <Clock size={13} />
                {daysUntilClose} days until close
              </span>
            )}
            {client.lastClose && <span>Last close: {formatDate(client.lastClose)}</span>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-surface-2 p-1 rounded-[12px] w-fit">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2 text-sm rounded-[10px] transition-all",
              activeTab === tab
                ? "bg-white text-ink font-medium shadow-sm"
                : "text-ink-3 hover:text-ink"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "Overview" && (
        <div>
          {/* Mini stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Matched", value: `${matched}/${client.transactions.length}`, sub: "transactions" },
              { label: "Exceptions", value: exceptions, sub: "need review" },
              { label: "Entries drafted", value: docsDrafts, sub: "journal entries" },
              { label: "Docs received", value: `${docsReceived}/${client.documents.length}`, sub: "documents" },
            ].map(s => (
              <Card key={s.label} className="p-4">
                <p className="text-xs font-mono text-ink-3 mb-1">{s.label.toUpperCase()}</p>
                <p className="text-2xl font-display text-ink">{s.value}</p>
                <p className="text-xs text-ink-3">{s.sub}</p>
              </Card>
            ))}
          </div>

          {/* AI insight */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-accent" />
              <h3 className="font-semibold text-ink">Aqqrue insight for {new Date().toLocaleString("default", { month: "long" })}</h3>
            </div>
            <p className="text-sm text-ink-2 leading-relaxed">{commentary}</p>
          </Card>
        </div>
      )}

      {activeTab === "Reconcile" && (
        <div>
          <div className="flex items-center justify-between mb-5">
            <div className="flex gap-2">
              {(["All", "Matched", "Unmatched", "Exceptions"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setTxFilter(f)}
                  className={cn(
                    "px-3 py-1.5 text-sm rounded-[8px] transition-colors border",
                    txFilter === f
                      ? "bg-accent text-white border-accent"
                      : "bg-white text-ink-2 border-[#0f111715] hover:bg-surface"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
            <Button size="sm" loading={loadingAI} onClick={runReconciliation}>
              <RefreshCw size={14} className="mr-1.5" /> Run reconciliation
            </Button>
          </div>

          {reconcileResult && (
            <Card className="mb-4 bg-accent-light border-accent/20">
              <div className="flex items-start gap-2">
                <Sparkles size={14} className="text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-accent mb-1">AI Reconciliation Results</p>
                  <p className="text-xs text-accent/80 leading-relaxed whitespace-pre-wrap">{reconcileResult}</p>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-0 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#0f111710] bg-surface">
                  <th className="text-left px-4 py-3 text-xs font-mono text-ink-3">DATE</th>
                  <th className="text-left px-4 py-3 text-xs font-mono text-ink-3">DESCRIPTION</th>
                  <th className="text-right px-4 py-3 text-xs font-mono text-ink-3">AMOUNT</th>
                  <th className="text-left px-4 py-3 text-xs font-mono text-ink-3">ACCOUNT</th>
                  <th className="text-left px-4 py-3 text-xs font-mono text-ink-3">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredTxns.slice(0, 20).map(tx => (
                  <tr key={tx.id} className={cn(
                    "border-b border-[#0f111708] hover:bg-surface/50 transition-colors",
                    !tx.matched && tx.category !== "EXCEPTION" && "bg-amber-50/50",
                    tx.category === "EXCEPTION" && "bg-red-50/50"
                  )}>
                    <td className="px-4 py-3 text-xs font-mono text-ink-3">{new Date(tx.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td>
                    <td className="px-4 py-3 text-sm text-ink-2 max-w-[200px] truncate">{tx.description}</td>
                    <td className={cn("px-4 py-3 text-sm font-mono text-right", tx.amount >= 0 ? "text-accent" : "text-ink-2")}>
                      {tx.amount >= 0 ? "+" : ""}{formatCurrency(tx.amount)}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-3 max-w-[140px] truncate">{tx.account}</td>
                    <td className="px-4 py-3">
                      {tx.category === "EXCEPTION" ? (
                        <Badge variant="error">Exception</Badge>
                      ) : tx.matched ? (
                        <div className="flex items-center gap-1 text-accent">
                          <CheckCircle2 size={13} />
                          <span className="text-xs">Matched</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-amber-600">
                          <AlertCircle size={13} />
                          <span className="text-xs">Unmatched</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {activeTab === "Journal Entries" && (
        <div>
          <div className="flex justify-between items-center mb-5">
            <p className="text-sm text-ink-3">{client.journalEntries.length} entries</p>
          </div>
          <div className="space-y-3">
            {client.journalEntries.map(entry => (
              <Card key={entry.id} className="p-0">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface/50 rounded-[12px] transition-colors"
                  onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-xs font-mono text-ink-3">{new Date(entry.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</div>
                    <div>
                      <p className="text-sm font-medium text-ink">{entry.debit} → {entry.credit}</p>
                      <p className="text-xs text-ink-3">{entry.memo}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-sm font-mono font-medium text-ink">{formatCurrency(entry.amount)}</p>
                    <StatusBadge status={entry.status} />
                    {expandedEntry === entry.id ? <ChevronUp size={15} className="text-ink-3" /> : <ChevronDown size={15} className="text-ink-3" />}
                  </div>
                </div>
                {expandedEntry === entry.id && entry.aiReason && (
                  <div className="px-4 pb-4">
                    <div className="bg-accent-light rounded-[10px] p-3 flex gap-2">
                      <Sparkles size={13} className="text-accent flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-accent mb-1">AI Reasoning</p>
                        <p className="text-xs text-accent/80 leading-relaxed">{entry.aiReason}</p>
                      </div>
                    </div>
                    {entry.status === "DRAFT" && (
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" variant="primary">Post entry</Button>
                        <Button size="sm" variant="secondary">Edit</Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === "Documents" && (
        <div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {client.documents.map(doc => (
              <Card key={doc.id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <FileText size={20} className={doc.status === "RECEIVED" ? "text-accent" : "text-ink-3"} />
                  <StatusBadge status={doc.status} />
                </div>
                <p className="text-sm font-medium text-ink mb-1">{doc.name}</p>
                {doc.dueDate && <p className="text-xs text-ink-3">Due: {formatDate(doc.dueDate)}</p>}
                {doc.status === "PENDING" && (
                  <Button size="sm" variant="secondary" className="mt-3 w-full">
                    <Send size={12} className="mr-1.5" /> Send reminder
                  </Button>
                )}
              </Card>
            ))}
          </div>

          {/* Upload zone */}
          <div className="border-2 border-dashed border-[#0f111720] rounded-[14px] p-12 text-center hover:border-accent transition-colors">
            <Upload size={24} className="text-ink-3 mx-auto mb-3" />
            <p className="text-sm font-medium text-ink mb-1">Drop files here to upload</p>
            <p className="text-xs text-ink-3">PDF, Excel, or image files accepted</p>
          </div>
        </div>
      )}

      {activeTab === "Commentary" && (
        <div>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-ink">Client Commentary</h3>
              <p className="text-sm text-ink-3">{new Date().toLocaleString("default", { month: "long", year: "numeric" })}</p>
            </div>
            <Button size="sm" variant="secondary" loading={loadingAI} onClick={regenerateCommentary}>
              <Sparkles size={14} className="mr-1.5" /> Regenerate
            </Button>
          </div>

          <Card className="mb-4">
            <textarea
              value={commentary}
              onChange={e => setCommentary(e.target.value)}
              className="w-full text-sm text-ink-2 leading-relaxed resize-none focus:outline-none min-h-[120px] bg-transparent"
              placeholder="AI-drafted commentary will appear here..."
            />
          </Card>

          <Button
            onClick={() => {
              navigator.clipboard.writeText(commentary);
            }}
          >
            Approve &amp; copy
          </Button>
        </div>
      )}

      <AICopilotButton clientId={client.id} />
    </div>
  );
}
