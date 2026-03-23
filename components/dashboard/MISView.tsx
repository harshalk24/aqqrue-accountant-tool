"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, RefreshCw, Sparkles, Download,
  TrendingUp, Copy, Share2, Calendar, ToggleLeft, ToggleRight,
  ArrowUpRight, BarChart2
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

interface ClientMIS {
  id: string;
  name: string;
  industry: string;
  revenue: number;
  expenses: number;
  netIncome: number;
  grossMargin: number;
  matched: number;
  totalTx: number;
  docsReceived: number;
  docsTotal: number;
  entriesDraft: number;
  categoryBreakdown: Record<string, number>;
}

interface Totals {
  revenue: number;
  expenses: number;
  netIncome: number;
  clients: number;
}

const REPORT_TYPES = ["P&L", "Cash Flow", "Balance Sheet", "Custom"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatINR(n: number) {
  return "₹" + Math.abs(n).toLocaleString("en-IN");
}

function formatL(n: number) {
  if (Math.abs(n) >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (Math.abs(n) >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return formatINR(n);
}

// Fake sparkline bars (8 bars, last is current)
function Sparkline({ positive }: { positive: boolean }) {
  const bars = [40, 55, 48, 62, 58, 70, 65, 80].map((h, i) => (
    <div
      key={i}
      className={cn("w-1.5 rounded-sm flex-shrink-0", positive ? "bg-green-400" : "bg-red-400")}
      style={{ height: `${h}%`, opacity: i === 7 ? 1 : 0.5 + i * 0.06 }}
    />
  ));
  return (
    <div className="flex items-end gap-0.5 h-10 mt-2">
      {bars}
    </div>
  );
}

function marginColor(m: number) {
  if (m >= 30) return "text-green-700 bg-green-50 border-green-200";
  if (m >= 10) return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-red-700 bg-red-50 border-red-200";
}

function MiniProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-surface-2 rounded-full overflow-hidden">
        <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-ink-3 font-mono w-7 text-right">{pct}%</span>
    </div>
  );
}

function NarrativeBlock({ text }: { text: string }) {
  // Very simple markdown-like rendering
  const lines = text.split("\n");
  return (
    <div className="prose prose-sm max-w-none space-y-2">
      {lines.map((line, i) => {
        if (line.startsWith("## ") || line.startsWith("# ")) {
          return <h3 key={i} className="text-sm font-bold text-ink mt-4 mb-1">{line.replace(/^#{1,2}\s*/, "").replace(/\*\*/g, "")}</h3>;
        }
        if (line.startsWith("**") && line.endsWith("**")) {
          return <p key={i} className="text-sm font-semibold text-ink">{line.replace(/\*\*/g, "")}</p>;
        }
        if (line.trim() === "") return <div key={i} className="h-1" />;
        return <p key={i} className="text-sm text-ink-2 leading-relaxed">{line.replace(/\*\*/g, "")}</p>;
      })}
    </div>
  );
}

export function MISView({ clients, totals }: { clients: ClientMIS[]; totals: Totals }) {
  const now = new Date();
  const [monthOffset, setMonthOffset] = useState(0);
  const [reportType, setReportType] = useState("P&L");
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [narrative, setNarrative] = useState<string | null>(null);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [copied, setCopied] = useState(false);

  const targetDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const periodLabel = `${MONTHS[targetDate.getMonth()]} ${targetDate.getFullYear()}`;

  async function handleRefresh() {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1200));
    setRefreshing(false);
  }

  async function handleGenerate() {
    setGenerating(true);
    setNarrative(null);
    try {
      const res = await fetch("/api/ai/mis-narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clients, totals, period: periodLabel }),
      });
      const data = await res.json();
      if (data.narrative) setNarrative(data.narrative);
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy() {
    if (!narrative) return;
    await navigator.clipboard.writeText(narrative);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Aggregate category breakdown across all clients
  const allCategories: Record<string, number> = {};
  clients.forEach(c => {
    Object.entries(c.categoryBreakdown).forEach(([cat, val]) => {
      allCategories[cat] = (allCategories[cat] || 0) + val;
    });
  });
  const topCategories = Object.entries(allCategories)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxCategoryVal = topCategories[0]?.[1] ?? 1;

  return (
    <div className="p-6 space-y-6">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Period selector */}
        <div className="flex items-center gap-1 bg-white border border-[#0f111720] rounded-[8px] px-1 py-1">
          <button onClick={() => setMonthOffset(o => o - 1)} className="p-1 rounded hover:bg-surface transition-colors text-ink-3 hover:text-ink">
            <ChevronLeft size={15} />
          </button>
          <span className="text-sm font-medium text-ink px-3 min-w-[110px] text-center">{periodLabel}</span>
          <button onClick={() => setMonthOffset(o => o + 1)} className="p-1 rounded hover:bg-surface transition-colors text-ink-3 hover:text-ink">
            <ChevronRight size={15} />
          </button>
        </div>

        {/* Report type pills */}
        <div className="flex gap-1 bg-surface-2 rounded-[8px] p-1">
          {REPORT_TYPES.map(t => (
            <button
              key={t}
              onClick={() => setReportType(t)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors",
                reportType === t ? "bg-white text-ink shadow-sm" : "text-ink-3 hover:text-ink"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex gap-2 ml-auto">
          <Button variant="secondary" size="sm" onClick={handleRefresh} className="gap-1.5">
            <RefreshCw size={13} className={cn(refreshing && "animate-spin")} />
            Refresh Data
          </Button>
          <Button size="sm" onClick={handleGenerate} loading={generating} className="gap-1.5">
            {!generating && <Sparkles size={13} />}
            Generate Report
          </Button>
          <div className="relative group">
            <Button variant="secondary" size="sm" className="gap-1.5">
              <Download size={13} /> Export
            </Button>
            <div className="absolute right-0 top-full mt-1 bg-white border border-[#0f111720] rounded-[8px] shadow-lg overflow-hidden opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity z-10 min-w-[120px]">
              {["Excel", "PDF", "Copy Link"].map(opt => (
                <button key={opt} className="block w-full text-left px-4 py-2 text-sm text-ink-2 hover:bg-surface transition-colors">
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Revenue", value: totals.revenue, positive: true, change: "+12%" },
          { label: "Total Expenses", value: totals.expenses, positive: false, change: "+8%" },
          { label: "Net Income", value: totals.netIncome, positive: totals.netIncome >= 0, change: "+18%" },
        ].map((kpi, i) => (
          <Card key={i} className="relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-ink-3 font-medium mb-1">{kpi.label}</p>
                <p className={cn("text-2xl font-bold", kpi.positive ? "text-ink" : "text-red-600")}>
                  {formatL(kpi.value)}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUpRight size={12} className="text-green-500" />
                  <span className="text-xs text-green-600 font-medium">{kpi.change} vs last month</span>
                </div>
              </div>
              <BarChart2 size={18} className="text-ink-3 mt-1" />
            </div>
            <Sparkline positive={kpi.positive} />
          </Card>
        ))}
      </div>

      {/* Client P&L table */}
      <div>
        <h3 className="text-sm font-semibold text-ink mb-3">Client P&L Summary — {periodLabel}</h3>
        <div className="bg-white border border-[#0f111715] rounded-[12px] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface border-b border-[#0f111710]">
                {["Client", "Industry", "Revenue", "Expenses", "Net Income", "Margin", "Recon %", "Status"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-ink-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clients.map((c, i) => {
                const reconPct = c.totalTx > 0 ? Math.round((c.matched / c.totalTx) * 100) : 0;
                const statusColor = c.entriesDraft > 0 ? "text-amber-600 bg-amber-50" : "text-green-700 bg-green-50";
                const statusLabel = c.entriesDraft > 0 ? `${c.entriesDraft} Draft` : "Ready";
                return (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-[#0f111708] last:border-0 hover:bg-surface/50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 font-medium text-ink">{c.name}</td>
                    <td className="px-4 py-3 text-ink-3 text-xs">{c.industry}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ink font-medium">{formatL(c.revenue)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ink">{formatL(c.expenses)}</td>
                    <td className={cn("px-4 py-3 font-mono text-xs font-semibold", c.netIncome >= 0 ? "text-green-700" : "text-red-600")}>
                      {c.netIncome >= 0 ? "" : "-"}{formatL(Math.abs(c.netIncome))}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full border", marginColor(c.grossMargin))}>
                        {c.grossMargin}%
                      </span>
                    </td>
                    <td className="px-4 py-3 min-w-[100px]">
                      <MiniProgressBar value={c.matched} max={c.totalTx} />
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full", statusColor)}>
                        {statusLabel}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category breakdown chart */}
      {topCategories.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-ink mb-3">Top Spending Categories</h3>
          <Card className="space-y-3">
            {topCategories.map(([cat, val]) => {
              const pct = Math.round((val / maxCategoryVal) * 100);
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-xs text-ink-2 w-32 flex-shrink-0 truncate">{cat}</span>
                  <div className="flex-1 h-5 bg-surface-2 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full bg-accent-light rounded-full flex items-center justify-end pr-2"
                    >
                    </motion.div>
                  </div>
                  <span className="text-xs font-mono text-ink-3 w-20 text-right flex-shrink-0">{formatL(val)}</span>
                </div>
              );
            })}
          </Card>
        </div>
      )}

      {/* AI Narrative */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Sparkles size={15} className="text-accent" />
            AI MIS Commentary
          </h3>
          {narrative && (
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleCopy} className="gap-1.5">
                <Copy size={12} /> {copied ? "Copied!" : "Copy"}
              </Button>
              <Button variant="secondary" size="sm" className="gap-1.5">
                <Download size={12} /> Export
              </Button>
            </div>
          )}
        </div>

        {generating && (
          <Card className="space-y-3">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-4/6" />
            <Skeleton className="h-4 w-36 mt-4" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
          </Card>
        )}

        {!generating && narrative && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <NarrativeBlock text={narrative} />
            </Card>
          </motion.div>
        )}

        {!generating && !narrative && (
          <Card className="text-center py-10 bg-surface/50 border-dashed">
            <Sparkles size={24} className="mx-auto text-ink-3 mb-2" />
            <p className="text-sm text-ink-3 mb-1">No report generated yet</p>
            <p className="text-xs text-ink-3">Click &quot;Generate Report&quot; to create an AI-powered MIS commentary</p>
          </Card>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm font-medium text-ink">Schedule Monthly</p>
            <p className="text-xs text-ink-3 mt-0.5">Auto-generate on month close</p>
          </div>
          <button onClick={() => setScheduleEnabled(e => !e)} className="text-ink-3 hover:text-ink transition-colors">
            {scheduleEnabled ? <ToggleRight size={24} className="text-accent" /> : <ToggleLeft size={24} />}
          </button>
        </Card>
        <Card className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface/50 transition-colors">
          <div>
            <p className="text-sm font-medium text-ink">Share with Partner</p>
            <p className="text-xs text-ink-3 mt-0.5">Send secure link</p>
          </div>
          <Share2 size={16} className="text-ink-3" />
        </Card>
        <Card className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface/50 transition-colors">
          <div>
            <p className="text-sm font-medium text-ink">Compare Last Month</p>
            <p className="text-xs text-ink-3 mt-0.5">Side-by-side analysis</p>
          </div>
          <Calendar size={16} className="text-ink-3" />
        </Card>
      </div>
    </div>
  );
}
