"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, FileText, LayoutTemplate, Check, Clock,
  Home, DollarSign, Calculator, TrendingDown, FileCheck, CreditCard,
  ChevronRight, X, Loader2
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

interface Client {
  id: string;
  name: string;
}

interface ParsedEntry {
  date: string;
  debit: string;
  credit: string;
  amount: number;
  memo: string;
  confidence?: "high" | "medium" | "low";
  description?: string;
}

interface BulkEntry extends ParsedEntry {
  selected: boolean;
}

const TEMPLATES = [
  {
    id: "rent",
    label: "Monthly Rent",
    debit: "Rent Expense",
    credit: "Cash",
    icon: Home,
    description: "Monthly office/property rent payment",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    id: "payroll",
    label: "Payroll",
    debit: "Salaries Expense",
    credit: "Bank",
    icon: DollarSign,
    description: "Monthly salary and wages",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    id: "tds",
    label: "TDS Provision",
    debit: "Tax Expense",
    credit: "TDS Payable",
    icon: Calculator,
    description: "Tax Deducted at Source provision",
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    id: "depreciation",
    label: "Depreciation",
    debit: "Depreciation Expense",
    credit: "Acc. Depreciation",
    icon: TrendingDown,
    description: "Monthly asset depreciation",
    color: "text-slate-600",
    bg: "bg-slate-50",
  },
  {
    id: "gst",
    label: "GST Entry",
    debit: "Input GST",
    credit: "Output GST",
    icon: FileCheck,
    description: "GST input/output reconciliation",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    id: "advance",
    label: "Advance Payment",
    debit: "Advance to Vendor",
    credit: "Bank",
    icon: CreditCard,
    description: "Advance payment to vendor/supplier",
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
];

const TABS = [
  { id: "natural", label: "Natural Language", icon: Sparkles },
  { id: "bulk", label: "Bulk Paste", icon: FileText },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
];

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-accent text-white px-4 py-3 rounded-[10px] shadow-lg text-sm font-medium"
    >
      <Check size={15} />
      {message}
    </motion.div>
  );
}

export function SmartEntryView({ clients }: { clients: Client[] }) {
  const [activeTab, setActiveTab] = useState("natural");
  const [nlText, setNlText] = useState("");
  const [selectedClient, setSelectedClient] = useState(clients[0]?.id ?? "");
  const [parsedEntry, setParsedEntry] = useState<ParsedEntry | null>(null);
  const [editedEntry, setEditedEntry] = useState<ParsedEntry | null>(null);
  const [nlLoading, setNlLoading] = useState(false);
  const [parseTime, setParseTime] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [bulkText, setBulkText] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkEntries, setBulkEntries] = useState<BulkEntry[]>([]);
  const [bulkSaving, setBulkSaving] = useState(false);

  async function handleParseNL() {
    if (!nlText.trim()) return;
    setNlLoading(true);
    setParsedEntry(null);
    const start = Date.now();
    try {
      const res = await fetch("/api/ai/parse-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: nlText, mode: "single" }),
      });
      const data = await res.json();
      if (data.result) {
        setParsedEntry(data.result);
        setEditedEntry(data.result);
        setParseTime((Date.now() - start) / 1000);
      }
    } finally {
      setNlLoading(false);
    }
  }

  async function handleSaveEntry() {
    if (!editedEntry || !selectedClient) return;
    setSaving(true);
    try {
      await fetch("/api/journal-entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editedEntry, clientId: selectedClient }),
      });
      setToast("Entry created");
      setParsedEntry(null);
      setEditedEntry(null);
      setNlText("");
    } finally {
      setSaving(false);
    }
  }

  async function handleParseBulk() {
    if (!bulkText.trim()) return;
    setBulkLoading(true);
    setBulkEntries([]);
    try {
      const res = await fetch("/api/ai/parse-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: bulkText, mode: "bulk" }),
      });
      const data = await res.json();
      if (Array.isArray(data.result)) {
        setBulkEntries(data.result.map((e: ParsedEntry) => ({ ...e, selected: true })));
      }
    } finally {
      setBulkLoading(false);
    }
  }

  async function handleCreateSelected() {
    const selected = bulkEntries.filter(e => e.selected);
    if (!selected.length || !selectedClient) return;
    setBulkSaving(true);
    try {
      for (const entry of selected) {
        await fetch("/api/journal-entries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...entry, clientId: selectedClient }),
        });
      }
      setToast(`${selected.length} entries created`);
      setBulkEntries([]);
      setBulkText("");
    } finally {
      setBulkSaving(false);
    }
  }

  function useTemplate(template: typeof TEMPLATES[0]) {
    setActiveTab("natural");
    setNlText(`${template.label}: debit ${template.debit}, credit ${template.credit}`);
    setParsedEntry({
      date: new Date().toISOString().split("T")[0],
      debit: template.debit,
      credit: template.credit,
      amount: 0,
      memo: template.description,
      confidence: "high",
    });
    setEditedEntry({
      date: new Date().toISOString().split("T")[0],
      debit: template.debit,
      credit: template.credit,
      amount: 0,
      memo: template.description,
      confidence: "high",
    });
  }

  const confidenceColor = {
    high: "text-green-600 bg-green-50",
    medium: "text-amber-600 bg-amber-50",
    low: "text-red-600 bg-red-50",
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Tab switcher */}
      <div className="flex gap-1 bg-surface-2 rounded-[12px] p-1 mb-6 w-fit">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-[9px] text-sm font-medium transition-all",
              activeTab === tab.id
                ? "bg-white text-ink shadow-sm"
                : "text-ink-3 hover:text-ink-2"
            )}
          >
            <tab.icon size={15} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Client selector — shown on NL and Bulk tabs */}
      {activeTab !== "templates" && (
        <div className="mb-4 flex items-center gap-3">
          <label className="text-sm text-ink-3 font-medium min-w-fit">Client</label>
          <select
            value={selectedClient}
            onChange={e => setSelectedClient(e.target.value)}
            className="border border-[#0f111720] rounded-[8px] px-3 py-1.5 text-sm text-ink bg-white focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* Natural Language Tab */}
        {activeTab === "natural" && (
          <motion.div
            key="natural"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="p-0 overflow-hidden">
              <div className="p-5 border-b border-[#0f111710]">
                <textarea
                  value={nlText}
                  onChange={e => setNlText(e.target.value)}
                  placeholder="Describe what happened. e.g. 'Paid office rent of ₹85,000 for March to DLF Properties' or 'Received payment of ₹2,40,000 from Henderson Co for consulting services'"
                  rows={4}
                  className="w-full text-sm text-ink placeholder-ink-3 resize-none focus:outline-none bg-transparent leading-relaxed"
                />
              </div>
              <div className="px-5 py-3 flex items-center justify-between bg-surface/50">
                <p className="text-xs text-ink-3">
                  Tip: Include amount, party name, and purpose for best results
                </p>
                <Button
                  onClick={handleParseNL}
                  loading={nlLoading}
                  disabled={!nlText.trim() || nlLoading}
                  className="gap-2"
                >
                  {!nlLoading && <Sparkles size={14} />}
                  Parse with AI
                </Button>
              </div>
            </Card>

            {/* Loading skeleton */}
            {nlLoading && (
              <div className="mt-4 space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-32 w-full" />
              </div>
            )}

            {/* Parsed result */}
            <AnimatePresence>
              {parsedEntry && editedEntry && !nlLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-ink">Parsed Entry</h3>
                    <div className="flex items-center gap-3">
                      {parsedEntry.confidence && (
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", confidenceColor[parsedEntry.confidence])}>
                          {parsedEntry.confidence} confidence
                        </span>
                      )}
                      {parseTime !== null && (
                        <span className="text-xs text-ink-3 flex items-center gap-1">
                          <Clock size={11} />
                          ⚡ Parsed in {parseTime.toFixed(1)}s
                        </span>
                      )}
                    </div>
                  </div>
                  <Card className="p-0 overflow-hidden">
                    <div className="grid grid-cols-2 gap-px bg-[#0f111710]">
                      {[
                        { label: "Date", key: "date", type: "date" },
                        { label: "Amount (₹)", key: "amount", type: "number" },
                        { label: "Debit Account", key: "debit", type: "text" },
                        { label: "Credit Account", key: "credit", type: "text" },
                      ].map(field => (
                        <div key={field.key} className="bg-white p-4">
                          <label className="text-xs text-ink-3 font-medium block mb-1">{field.label}</label>
                          <input
                            type={field.type}
                            value={String(editedEntry[field.key as keyof ParsedEntry])}
                            onChange={e => setEditedEntry(prev => prev ? {
                              ...prev,
                              [field.key]: field.type === "number" ? parseFloat(e.target.value) || 0 : e.target.value
                            } : prev)}
                            className="w-full text-sm text-ink bg-transparent focus:outline-none font-medium"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="bg-white p-4 border-t border-[#0f111710]">
                      <label className="text-xs text-ink-3 font-medium block mb-1">Memo</label>
                      <input
                        type="text"
                        value={editedEntry.memo}
                        onChange={e => setEditedEntry(prev => prev ? { ...prev, memo: e.target.value } : prev)}
                        className="w-full text-sm text-ink bg-transparent focus:outline-none"
                      />
                    </div>
                    <div className="px-4 py-3 bg-surface/50 border-t border-[#0f111710] flex justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => { setParsedEntry(null); setEditedEntry(null); }}>
                        <X size={13} className="mr-1" /> Discard
                      </Button>
                      <Button size="sm" loading={saving} onClick={handleSaveEntry} className="gap-1.5">
                        <Check size={13} /> Save Entry
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Bulk Paste Tab */}
        {activeTab === "bulk" && (
          <motion.div
            key="bulk"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="p-0 overflow-hidden">
              <div className="p-5 border-b border-[#0f111710]">
                <p className="text-xs text-ink-3 mb-3">
                  Paste rows from your bank statement, ERP export, or any spreadsheet. Aqqrue will structure them automatically.
                </p>
                <div className="bg-surface rounded-lg p-3 mb-3 font-mono text-xs text-ink-3">
                  <p>15-Mar&nbsp;&nbsp;NEFT/CR/HDFC/Henderson Co&nbsp;&nbsp;2,40,000</p>
                  <p>16-Mar&nbsp;&nbsp;UPI/DR/DLF Properties&nbsp;&nbsp;85,000</p>
                </div>
                <textarea
                  value={bulkText}
                  onChange={e => setBulkText(e.target.value)}
                  placeholder="Paste your transaction rows here..."
                  rows={6}
                  className="w-full text-sm text-ink placeholder-ink-3 resize-none focus:outline-none bg-transparent font-mono leading-relaxed"
                />
              </div>
              <div className="px-5 py-3 flex justify-end bg-surface/50">
                <Button onClick={handleParseBulk} loading={bulkLoading} disabled={!bulkText.trim() || bulkLoading} className="gap-2">
                  {!bulkLoading && <Sparkles size={14} />}
                  Parse All with AI
                </Button>
              </div>
            </Card>

            {bulkLoading && (
              <div className="mt-4 space-y-2">
                {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            )}

            {bulkEntries.length > 0 && !bulkLoading && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-ink">{bulkEntries.length} entries parsed</h3>
                  <div className="flex gap-2">
                    <button
                      className="text-xs text-ink-3 hover:text-ink underline"
                      onClick={() => setBulkEntries(e => e.map(x => ({ ...x, selected: true })))}
                    >Select all</button>
                    <span className="text-ink-3">·</span>
                    <button
                      className="text-xs text-ink-3 hover:text-ink underline"
                      onClick={() => setBulkEntries(e => e.map(x => ({ ...x, selected: false })))}
                    >Deselect all</button>
                  </div>
                </div>
                <Card className="p-0 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-surface border-b border-[#0f111710]">
                        <th className="w-8 p-3"></th>
                        <th className="text-left p-3 text-xs font-medium text-ink-3">Description</th>
                        <th className="text-left p-3 text-xs font-medium text-ink-3">Debit</th>
                        <th className="text-left p-3 text-xs font-medium text-ink-3">Credit</th>
                        <th className="text-right p-3 text-xs font-medium text-ink-3">Amount</th>
                        <th className="text-left p-3 text-xs font-medium text-ink-3">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bulkEntries.map((entry, i) => (
                        <motion.tr
                          key={i}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.04 }}
                          className={cn(
                            "border-b border-[#0f111708] last:border-0 transition-colors",
                            entry.selected ? "bg-white" : "bg-surface/50 opacity-50"
                          )}
                        >
                          <td className="p-3">
                            <input
                              type="checkbox"
                              checked={entry.selected}
                              onChange={e => setBulkEntries(prev => prev.map((x, j) => j === i ? { ...x, selected: e.target.checked } : x))}
                              className="accent-accent"
                            />
                          </td>
                          <td className="p-3 text-ink max-w-[180px] truncate">{entry.description || entry.memo}</td>
                          <td className="p-3 text-ink-2">{entry.debit}</td>
                          <td className="p-3 text-ink-2">{entry.credit}</td>
                          <td className="p-3 text-right font-mono font-medium text-ink">
                            ₹{entry.amount.toLocaleString("en-IN")}
                          </td>
                          <td className="p-3 text-ink-3 text-xs">{entry.date?.split("T")[0]}</td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="px-4 py-3 bg-surface/50 border-t border-[#0f111710] flex items-center justify-between">
                    <span className="text-xs text-ink-3">
                      {bulkEntries.filter(e => e.selected).length} of {bulkEntries.length} selected
                    </span>
                    <Button
                      size="sm"
                      loading={bulkSaving}
                      disabled={!bulkEntries.some(e => e.selected)}
                      onClick={handleCreateSelected}
                      className="gap-1.5"
                    >
                      <Check size={13} />
                      Create Selected Entries
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Templates Tab */}
        {activeTab === "templates" && (
          <motion.div
            key="templates"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {TEMPLATES.map((tpl, i) => (
                <motion.div
                  key={tpl.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Card className="flex flex-col gap-3 bg-accent-light/30 border-accent-light hover:shadow-md transition-shadow cursor-default">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", tpl.bg)}>
                      <tpl.icon size={20} className={tpl.color} />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-ink text-sm">{tpl.label}</p>
                      <p className="text-xs text-ink-3 mt-0.5">{tpl.description}</p>
                      <div className="mt-2 flex gap-2 text-xs font-mono">
                        <span className="bg-white border border-[#0f111715] px-1.5 py-0.5 rounded text-ink-2">Dr: {tpl.debit}</span>
                      </div>
                      <div className="mt-1 flex gap-2 text-xs font-mono">
                        <span className="bg-white border border-[#0f111715] px-1.5 py-0.5 rounded text-ink-2">Cr: {tpl.credit}</span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => useTemplate(tpl)}
                      className="gap-1.5 mt-auto w-full"
                    >
                      Use Template <ChevronRight size={12} />
                    </Button>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
