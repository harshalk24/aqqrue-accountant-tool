"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import Link from "next/link";

type JournalEntryWithClient = {
  id: string;
  date: string;
  debit: string;
  credit: string;
  amount: number;
  memo: string | null;
  status: string;
  aiReason: string | null;
  client: {
    id: string;
    name: string;
  };
};

type FilterTab = "All" | "DRAFT" | "POSTED";

interface JournalEntriesListProps {
  entries: JournalEntryWithClient[];
}

export function JournalEntriesList({ entries }: JournalEntriesListProps) {
  const [filter, setFilter] = useState<FilterTab>("All");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [postingIds, setPostingIds] = useState<Set<string>>(new Set());

  const tabs: FilterTab[] = ["All", "DRAFT", "POSTED"];
  const tabLabels: Record<FilterTab, string> = {
    All: "All",
    DRAFT: "Draft",
    POSTED: "Posted",
  };

  const filtered =
    filter === "All" ? entries : entries.filter((e) => e.status === filter);

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  async function postEntry(id: string) {
    setPostingIds((prev) => new Set(prev).add(id));
    try {
      await fetch(`/api/journal/${id}/post`, { method: "PATCH" });
      // Refresh the page to reflect new status
      window.location.reload();
    } catch {
      setPostingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-surface-2 rounded-[10px] w-fit">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              "px-4 py-1.5 text-sm font-medium rounded-lg transition-all",
              filter === tab
                ? "bg-white text-ink shadow-sm"
                : "text-ink-3 hover:text-ink-2"
            )}
          >
            {tabLabels[tab]}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="text-center py-20">
          <p className="text-ink-3">No journal entries found.</p>
        </div>
      )}

      {/* Entry list */}
      <div className="space-y-3">
        {filtered.map((entry) => {
          const isExpanded = expandedIds.has(entry.id);
          const isPosting = postingIds.has(entry.id);

          return (
            <Card key={entry.id} className="p-0 overflow-hidden">
              <div className="p-5">
                <div className="flex items-start gap-4">
                  {/* Left: date + client */}
                  <div className="w-28 flex-shrink-0">
                    <p className="font-mono text-xs text-ink-3">
                      {formatDate(entry.date)}
                    </p>
                    <p className="text-xs text-ink-3 mt-0.5 truncate">
                      {entry.client.name}
                    </p>
                  </div>

                  {/* Center: accounts + memo */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/dashboard/clients/${entry.client.id}`}
                      className="block hover:underline"
                    >
                      <p className="text-sm font-medium text-ink truncate">
                        {entry.debit} → {entry.credit}
                      </p>
                    </Link>
                    {entry.memo && (
                      <p className="text-xs text-ink-3 mt-0.5 truncate">
                        {entry.memo}
                      </p>
                    )}
                  </div>

                  {/* Right: amount + status + expand */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="font-mono text-sm text-ink">
                      {formatCurrency(entry.amount)}
                    </span>
                    <StatusBadge status={entry.status} />
                    {entry.status === "DRAFT" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={isPosting}
                        onClick={() => postEntry(entry.id)}
                      >
                        Post
                      </Button>
                    )}
                    <button
                      onClick={() => toggleExpand(entry.id)}
                      className="p-1 rounded hover:bg-surface transition-colors text-ink-3 hover:text-ink"
                      aria-label={isExpanded ? "Collapse" : "Expand"}
                    >
                      {isExpanded ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* AI reasoning panel */}
              {isExpanded && (
                <div className="px-5 pb-5">
                  <div className="bg-accent-light border border-accent/20 rounded-lg p-4">
                    <p className="text-xs font-mono text-accent mb-1">
                      AI REASONING
                    </p>
                    <p className="text-sm text-accent/80">
                      {entry.aiReason ?? "No AI reasoning recorded for this entry."}
                    </p>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
