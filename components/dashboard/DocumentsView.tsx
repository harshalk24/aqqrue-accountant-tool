"use client";

import { useState, useRef } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Upload, Bell, FileText } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import Link from "next/link";

type DocumentWithClient = {
  id: string;
  name: string;
  status: string;
  dueDate: string | null;
  client: {
    id: string;
    name: string;
  };
};

type Stats = {
  total: number;
  received: number;
  pending: number;
  overdue: number;
};

type FilterTab = "All" | "RECEIVED" | "PENDING";

interface DocumentsViewProps {
  documents: DocumentWithClient[];
  stats: Stats;
}

export function DocumentsView({ documents, stats }: DocumentsViewProps) {
  const [filter, setFilter] = useState<FilterTab>("All");
  const [dragging, setDragging] = useState(false);
  const [sendingIds, setSendingIds] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs: FilterTab[] = ["All", "RECEIVED", "PENDING"];
  const tabLabels: Record<FilterTab, string> = {
    All: "All",
    RECEIVED: "Received",
    PENDING: "Pending",
  };

  const filtered =
    filter === "All" ? documents : documents.filter((d) => d.status === filter);

  const statCards = [
    { label: "Total", value: stats.total, color: "text-ink" },
    { label: "Received", value: stats.received, color: "text-accent" },
    { label: "Pending", value: stats.pending, color: "text-amber-600" },
    { label: "Overdue", value: stats.overdue, color: "text-red-600" },
  ];

  async function sendReminder(id: string) {
    setSendingIds((prev) => new Set(prev).add(id));
    try {
      await fetch(`/api/documents/${id}/remind`, { method: "POST" });
    } finally {
      setSendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    // In a real implementation this would upload the files
    const files = Array.from(e.dataTransfer.files);
    console.log("Dropped files:", files.map((f) => f.name));
  }

  function isOverdue(doc: DocumentWithClient): boolean {
    if (doc.status !== "PENDING" || !doc.dueDate) return false;
    return new Date(doc.dueDate) < new Date();
  }

  return (
    <div>
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-xs font-mono text-ink-3 mb-2">
              {s.label.toUpperCase()}
            </p>
            <p className={cn("text-3xl font-display", s.color)}>{s.value}</p>
          </Card>
        ))}
      </div>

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

      {/* Document grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-ink-3">No documents found.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {filtered.map((doc) => {
            const overdue = isOverdue(doc);
            const isSending = sendingIds.has(doc.id);

            return (
              <Card key={doc.id} className="p-5 flex flex-col gap-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-surface-2 flex items-center justify-center flex-shrink-0">
                      <FileText size={16} className="text-ink-3" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">
                        {doc.name}
                      </p>
                      <Link
                        href={`/dashboard/clients/${doc.client.id}`}
                        className="text-xs text-ink-3 hover:text-accent transition-colors"
                      >
                        {doc.client.name}
                      </Link>
                    </div>
                  </div>
                  <StatusBadge status={doc.status} />
                </div>

                {/* Due date */}
                {doc.dueDate && (
                  <p
                    className={cn(
                      "text-xs font-mono",
                      overdue ? "text-red-600" : "text-ink-3"
                    )}
                  >
                    {overdue ? "Overdue · " : "Due · "}
                    {formatDate(doc.dueDate)}
                  </p>
                )}

                {/* Action */}
                <div className="mt-auto">
                  {doc.status === "PENDING" ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="w-full"
                      loading={isSending}
                      onClick={() => sendReminder(doc.id)}
                    >
                      <Bell size={14} className="mr-1.5" />
                      Send reminder
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full"
                    >
                      <Upload size={14} className="mr-1.5" />
                      View file
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Upload zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-[12px] p-12 text-center cursor-pointer transition-all",
          dragging
            ? "border-accent bg-accent-light"
            : "border-[#0f111720] hover:border-accent/50 hover:bg-surface-2"
        )}
      >
        <Upload
          size={24}
          className={cn(
            "mx-auto mb-3",
            dragging ? "text-accent" : "text-ink-3"
          )}
        />
        <p className="text-sm font-medium text-ink-2">
          Drop documents here or{" "}
          <span className="text-accent">browse files</span>
        </p>
        <p className="text-xs text-ink-3 mt-1">PDF, Excel, CSV up to 25MB</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            console.log("Selected files:", files.map((f) => f.name));
          }}
        />
      </div>
    </div>
  );
}
