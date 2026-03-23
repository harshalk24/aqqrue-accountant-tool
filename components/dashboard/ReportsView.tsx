"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Download, Sparkles, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import Link from "next/link";

type ClientReport = {
  id: string;
  name: string;
  industry: string | null;
  status: string;
  revenue: number;
  expenses: number;
  netIncome: number;
  matchRate: number;
  docsReceived: number;
  docsTotal: number;
  entriesDraft: number;
  entriesPosted: number;
};

type Totals = {
  revenue: number;
  expenses: number;
  netIncome: number;
};

interface ReportsViewProps {
  clients: ClientReport[];
  totals: Totals;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function ReportsView({ clients, totals }: ReportsViewProps) {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear] = useState(now.getFullYear());

  function exportCSV() {
    const headers = [
      "Client",
      "Industry",
      "Revenue",
      "Expenses",
      "Net Income",
      "Match %",
      "Docs Received",
      "Docs Total",
      "Entries Draft",
      "Entries Posted",
      "Status",
    ];
    const rows = clients.map((c) => [
      c.name,
      c.industry ?? "",
      c.revenue.toFixed(2),
      c.expenses.toFixed(2),
      c.netIncome.toFixed(2),
      `${c.matchRate}%`,
      c.docsReceived,
      c.docsTotal,
      c.entriesDraft,
      c.entriesPosted,
      c.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aqqrue-report-${MONTHS[selectedMonth]}-${selectedYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const summaryCards = [
    {
      label: "Total Revenue",
      value: totals.revenue,
      icon: TrendingUp,
      color: "text-accent",
      bg: "bg-accent-light",
    },
    {
      label: "Total Expenses",
      value: totals.expenses,
      icon: TrendingDown,
      color: "text-ink-2",
      bg: "bg-surface-2",
    },
    {
      label: "Net Income",
      value: totals.netIncome,
      icon: DollarSign,
      color: totals.netIncome >= 0 ? "text-accent" : "text-red-600",
      bg: totals.netIncome >= 0 ? "bg-accent-light" : "bg-red-50",
    },
  ];

  return (
    <div>
      {/* Period selector + actions */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex gap-1 p-1 bg-surface-2 rounded-[10px] flex-wrap">
          {MONTHS.map((month, i) => (
            <button
              key={month}
              onClick={() => setSelectedMonth(i)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                selectedMonth === i
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink-3 hover:text-ink-2"
              )}
            >
              {month.slice(0, 3)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={exportCSV}>
            <Download size={14} className="mr-1.5" />
            Export CSV
          </Button>
          <Button size="sm">
            <Sparkles size={14} className="mr-1.5" />
            AI Summary
          </Button>
        </div>
      </div>

      {/* Summary stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {summaryCards.map((s) => (
          <Card key={s.label} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-mono text-ink-3">{s.label.toUpperCase()}</p>
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", s.bg)}>
                <s.icon size={16} className={s.color} />
              </div>
            </div>
            <p className={cn("text-3xl font-display", s.color)}>
              {formatCurrency(s.value)}
            </p>
          </Card>
        ))}
      </div>

      {/* Client performance table */}
      <Card className="p-0 overflow-hidden">
        <div className="p-6 border-b border-[#0f111715]">
          <h2 className="font-semibold text-ink">Client Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#0f111715] bg-surface">
                <th className="text-left px-6 py-3 text-xs font-mono text-ink-3">CLIENT</th>
                <th className="text-left px-4 py-3 text-xs font-mono text-ink-3">INDUSTRY</th>
                <th className="text-right px-4 py-3 text-xs font-mono text-ink-3">REVENUE</th>
                <th className="text-right px-4 py-3 text-xs font-mono text-ink-3">EXPENSES</th>
                <th className="text-right px-4 py-3 text-xs font-mono text-ink-3">NET</th>
                <th className="text-left px-4 py-3 text-xs font-mono text-ink-3">MATCH %</th>
                <th className="text-center px-4 py-3 text-xs font-mono text-ink-3">DOCS</th>
                <th className="text-center px-4 py-3 text-xs font-mono text-ink-3">ENTRIES</th>
                <th className="text-center px-4 py-3 text-xs font-mono text-ink-3">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0f111710]">
              {clients.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-ink-3 text-sm">
                    No client data available.
                  </td>
                </tr>
              )}
              {clients.map((c) => (
                <tr
                  key={c.id}
                  className="hover:bg-surface/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <Link
                      href={`/dashboard/clients/${c.id}`}
                      className="text-sm font-medium text-ink hover:text-accent transition-colors"
                    >
                      {c.name}
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-sm text-ink-3">
                    {c.industry ?? "—"}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-sm text-ink">
                    {formatCurrency(c.revenue)}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-sm text-ink-2">
                    {formatCurrency(c.expenses)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-4 text-right font-mono text-sm",
                      c.netIncome >= 0 ? "text-accent" : "text-red-600"
                    )}
                  >
                    {formatCurrency(c.netIncome)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 min-w-[100px]">
                      <div className="flex-1 bg-surface-2 rounded-full h-1.5">
                        <div
                          className={cn(
                            "h-1.5 rounded-full transition-all",
                            c.matchRate >= 80
                              ? "bg-accent"
                              : c.matchRate >= 50
                              ? "bg-amber-400"
                              : "bg-red-400"
                          )}
                          style={{ width: `${c.matchRate}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-ink-3 w-8 text-right">
                        {c.matchRate}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-ink-3">
                    <span className="font-mono">{c.docsReceived}/{c.docsTotal}</span>
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-ink-3">
                    <span className="font-mono">
                      {c.entriesPosted}P · {c.entriesDraft}D
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
