"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, LayoutGrid, List, AlertCircle, Bell, ChevronRight,
  Check, Calendar, Building2, Tag
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface InvoiceClient {
  id: string;
  name: string;
}

interface Invoice {
  id: string;
  clientId: string;
  vendorName: string;
  invoiceNo: string | null;
  amount: number;
  dueDate: string | null;
  receivedDate: string;
  status: string;
  category: string | null;
  notes: string | null;
  aiExtracted: boolean;
  createdAt: string;
  client: InvoiceClient;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; header: string; dot: string }> = {
  RECEIVED:   { label: "Received",   color: "text-blue-700 bg-blue-50 border-blue-100",    header: "bg-blue-50 border-blue-200 text-blue-700",   dot: "bg-blue-400" },
  PROCESSING: { label: "Processing", color: "text-amber-700 bg-amber-50 border-amber-100",  header: "bg-amber-50 border-amber-200 text-amber-700",  dot: "bg-amber-400" },
  APPROVED:   { label: "Approved",   color: "text-violet-700 bg-violet-50 border-violet-100", header: "bg-violet-50 border-violet-200 text-violet-700", dot: "bg-violet-400" },
  PAID:       { label: "Paid",       color: "text-green-700 bg-green-50 border-green-100",  header: "bg-green-50 border-green-200 text-green-700",  dot: "bg-green-400" },
  OVERDUE:    { label: "Overdue",    color: "text-red-700 bg-red-50 border-red-100",        header: "bg-red-50 border-red-200 text-red-700",        dot: "bg-red-500" },
};

const STATUS_ORDER = ["RECEIVED", "PROCESSING", "APPROVED", "PAID", "OVERDUE"];
const NEXT_STATUS: Record<string, string> = {
  RECEIVED: "PROCESSING",
  PROCESSING: "APPROVED",
  APPROVED: "PAID",
};

function formatINR(amount: number) {
  return "₹" + amount.toLocaleString("en-IN");
}

function ageBucket(dueDateStr: string | null): string {
  if (!dueDateStr) return "Current";
  const due = new Date(dueDateStr);
  const today = new Date();
  const diffDays = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Current";
  if (diffDays <= 30) return "1-30 days";
  if (diffDays <= 60) return "31-60 days";
  return "60+ days";
}

function dueDateLabel(dueDateStr: string | null) {
  if (!dueDateStr) return { label: "No due date", color: "text-ink-3" };
  const due = new Date(dueDateStr);
  const today = new Date();
  const diffDays = Math.floor((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const formatted = due.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  if (diffDays < 0) return { label: `Overdue by ${Math.abs(diffDays)}d`, color: "text-red-600" };
  if (diffDays === 0) return { label: "Due today", color: "text-amber-600" };
  if (diffDays <= 7) return { label: `Due in ${diffDays}d`, color: "text-amber-500" };
  return { label: formatted, color: "text-ink-3" };
}

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 2500);
    return () => clearTimeout(t);
  }, [onDismiss]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-accent text-white px-4 py-3 rounded-[10px] shadow-lg text-sm font-medium"
    >
      <Check size={15} /> {message}
    </motion.div>
  );
}

function InvoiceCard({
  invoice,
  onStatusChange,
}: {
  invoice: Invoice;
  onStatusChange: (id: string, status: string) => void;
}) {
  const { label: dueLabel, color: dueColor } = dueDateLabel(invoice.dueDate);
  const isOverdue = invoice.status === "OVERDUE";
  const nextStatus = NEXT_STATUS[invoice.status];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2, boxShadow: "0 4px 16px rgba(15,17,23,0.10)" }}
      className={cn(
        "bg-white rounded-[10px] border border-[#0f111715] p-4 cursor-default transition-shadow",
        isOverdue && "border-l-4 border-l-red-400"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <p className="font-semibold text-sm text-ink truncate">{invoice.vendorName}</p>
          <p className="text-xs text-ink-3 mt-0.5 flex items-center gap-1">
            <Building2 size={10} /> {invoice.client.name}
          </p>
        </div>
        {invoice.category && (
          <span className="flex-shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full bg-surface-2 text-ink-3 flex items-center gap-1">
            <Tag size={9} /> {invoice.category}
          </span>
        )}
      </div>

      {invoice.invoiceNo && (
        <p className="font-mono text-[11px] text-ink-3 mb-2">{invoice.invoiceNo}</p>
      )}

      <p className="text-lg font-bold text-ink mb-2">{formatINR(invoice.amount)}</p>

      <div className={cn("text-xs flex items-center gap-1 mb-3", dueColor)}>
        <Calendar size={11} /> {dueLabel}
      </div>

      <div className="flex items-center gap-1.5 mt-2">
        {nextStatus && (
          <button
            onClick={() => onStatusChange(invoice.id, nextStatus)}
            className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-surface hover:bg-surface-2 text-ink-2 transition-colors"
          >
            {nextStatus === "PAID" ? <Check size={11} /> : <ChevronRight size={11} />}
            {nextStatus === "PAID" ? "Mark Paid" : `→ ${STATUS_CONFIG[nextStatus].label}`}
          </button>
        )}
        {isOverdue && (
          <button
            onClick={() => onStatusChange(invoice.id, "PAID")}
            className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
          >
            <Check size={11} /> Mark Paid
          </button>
        )}
        {isOverdue && (
          <button className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors">
            <Bell size={11} /> Remind
          </button>
        )}
      </div>
    </motion.div>
  );
}

function InvoiceRow({
  invoice,
  onStatusChange,
}: {
  invoice: Invoice;
  onStatusChange: (id: string, status: string) => void;
}) {
  const cfg = STATUS_CONFIG[invoice.status];
  const { label: dueLabel, color: dueColor } = dueDateLabel(invoice.dueDate);
  const nextStatus = NEXT_STATUS[invoice.status];
  const isOverdue = invoice.status === "OVERDUE";

  return (
    <motion.tr
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn("border-b border-[#0f111708] last:border-0 hover:bg-surface/50 transition-colors", isOverdue && "border-l-2 border-l-red-400")}
    >
      <td className="px-4 py-3">
        <p className="font-medium text-sm text-ink">{invoice.vendorName}</p>
        <p className="text-xs text-ink-3">{invoice.client.name}</p>
      </td>
      <td className="px-4 py-3 font-mono text-xs text-ink-3">{invoice.invoiceNo ?? "—"}</td>
      <td className="px-4 py-3 text-sm font-semibold text-ink">{formatINR(invoice.amount)}</td>
      <td className={cn("px-4 py-3 text-xs", dueColor)}>{dueLabel}</td>
      <td className="px-4 py-3">
        {invoice.category && (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-surface-2 text-ink-3">{invoice.category}</span>
        )}
      </td>
      <td className="px-4 py-3">
        <span className={cn("text-[11px] font-medium px-2.5 py-1 rounded-full border", cfg.color)}>
          <span className={cn("inline-block w-1.5 h-1.5 rounded-full mr-1.5", cfg.dot)}></span>
          {cfg.label}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-1">
          {nextStatus && (
            <button
              onClick={() => onStatusChange(invoice.id, nextStatus)}
              className="text-[11px] px-2 py-1 rounded bg-surface hover:bg-surface-2 text-ink-2 transition-colors font-medium"
            >
              {nextStatus === "PAID" ? "Mark Paid" : `→ ${STATUS_CONFIG[nextStatus].label}`}
            </button>
          )}
          {isOverdue && (
            <button
              onClick={() => onStatusChange(invoice.id, "PAID")}
              className="text-[11px] px-2 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-medium"
            >
              Mark Paid
            </button>
          )}
        </div>
      </td>
    </motion.tr>
  );
}

export function InvoiceHub({ invoices: initialInvoices }: { invoices: Invoice[] }) {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = invoices.filter(inv =>
    [inv.vendorName, inv.client.name, inv.invoiceNo, inv.category].some(
      s => s?.toLowerCase().includes(search.toLowerCase())
    )
  );

  // Stats
  const totalCount = invoices.length;
  const overdueCount = invoices.filter(i => i.status === "OVERDUE").length;
  const now = new Date();
  const monthDue = invoices.filter(i => {
    if (!i.dueDate) return false;
    const d = new Date(i.dueDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const pendingValue = invoices.filter(i => i.status !== "PAID").reduce((s, i) => s + i.amount, 0);

  // Aging buckets
  const agingGroups = [
    { label: "Current", color: "bg-green-500", textColor: "text-green-700" },
    { label: "1-30 days", color: "bg-amber-400", textColor: "text-amber-700" },
    { label: "31-60 days", color: "bg-orange-500", textColor: "text-orange-700" },
    { label: "60+ days", color: "bg-red-500", textColor: "text-red-700" },
  ];

  const agingData = agingGroups.map(g => {
    const group = invoices.filter(i => i.status !== "PAID" && ageBucket(i.dueDate) === g.label);
    return { ...g, count: group.length, total: group.reduce((s, i) => s + i.amount, 0) };
  });

  async function handleStatusChange(id: string, newStatus: string) {
    try {
      const res = await fetch(`/api/invoices/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: newStatus } : inv));
        setToast(`Marked as ${STATUS_CONFIG[newStatus]?.label ?? newStatus}`);
      }
    } catch { /* ignore */ }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Invoices", value: totalCount, sub: "across all clients", color: "" },
          { label: "Overdue", value: overdueCount, sub: "require attention", color: "text-red-600" },
          { label: "Due This Month", value: monthDue, sub: "invoices", color: "" },
          { label: "Pending Value", value: formatINR(pendingValue), sub: "to be processed", color: "text-accent" },
        ].map((stat, i) => (
          <Card key={i} className="p-4">
            <p className="text-xs text-ink-3 font-medium mb-1">{stat.label}</p>
            <p className={cn("text-2xl font-bold text-ink", stat.color)}>{stat.value}</p>
            <p className="text-xs text-ink-3 mt-0.5">{stat.sub}</p>
          </Card>
        ))}
      </div>

      {/* Aging buckets */}
      <div className="bg-white border border-[#0f111715] rounded-[12px] p-4">
        <p className="text-xs font-medium text-ink-3 mb-3 uppercase tracking-wider">Invoice Aging</p>
        <div className="grid grid-cols-4 gap-3">
          {agingData.map(bucket => (
            <div key={bucket.label} className="flex items-center gap-3">
              <div className={cn("w-2 h-10 rounded-full flex-shrink-0", bucket.color)} />
              <div>
                <p className={cn("text-sm font-semibold", bucket.textColor)}>{bucket.count}</p>
                <p className="text-xs text-ink-3">{bucket.label}</p>
                {bucket.total > 0 && (
                  <p className="text-[10px] text-ink-3 font-mono mt-0.5">{formatINR(bucket.total)}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search + view toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <input
            type="text"
            placeholder="Search invoices..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-[#0f111720] rounded-[8px] bg-white focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex gap-1 bg-surface-2 rounded-[8px] p-1 ml-auto">
          <button
            onClick={() => setView("kanban")}
            className={cn("p-1.5 rounded-[6px] transition-colors", view === "kanban" ? "bg-white shadow-sm text-ink" : "text-ink-3 hover:text-ink")}
          >
            <LayoutGrid size={15} />
          </button>
          <button
            onClick={() => setView("list")}
            className={cn("p-1.5 rounded-[6px] transition-colors", view === "list" ? "bg-white shadow-sm text-ink" : "text-ink-3 hover:text-ink")}
          >
            <List size={15} />
          </button>
        </div>
      </div>

      {/* Kanban */}
      {view === "kanban" && (
        <div className="grid grid-cols-5 gap-4 min-h-[400px]">
          {STATUS_ORDER.map(status => {
            const cfg = STATUS_CONFIG[status];
            const colInvoices = filtered.filter(i => i.status === status);
            return (
              <div key={status} className="flex flex-col gap-3">
                <div className={cn("flex items-center justify-between px-3 py-2 rounded-[8px] border", cfg.header)}>
                  <div className="flex items-center gap-1.5">
                    <span className={cn("w-2 h-2 rounded-full", cfg.dot)} />
                    <span className="text-xs font-semibold">{cfg.label}</span>
                  </div>
                  <span className="text-xs font-mono">{colInvoices.length}</span>
                </div>
                <AnimatePresence>
                  {colInvoices.map(inv => (
                    <InvoiceCard key={inv.id} invoice={inv} onStatusChange={handleStatusChange} />
                  ))}
                </AnimatePresence>
                {colInvoices.length === 0 && (
                  <div className="flex-1 border-2 border-dashed border-[#0f111710] rounded-[10px] flex items-center justify-center py-8">
                    <p className="text-xs text-ink-3">No invoices</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* List */}
      {view === "list" && (
        <div className="bg-white border border-[#0f111715] rounded-[12px] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface border-b border-[#0f111710]">
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-3">Vendor / Client</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-3">Invoice #</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-3">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-3">Due Date</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-3">Category</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-3">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map(inv => (
                  <InvoiceRow key={inv.id} invoice={inv} onStatusChange={handleStatusChange} />
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center">
              <AlertCircle size={24} className="mx-auto text-ink-3 mb-2" />
              <p className="text-sm text-ink-3">No invoices found</p>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
