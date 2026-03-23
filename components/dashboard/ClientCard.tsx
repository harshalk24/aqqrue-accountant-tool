import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "./StatusBadge";
import { formatDate } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

interface ClientCardProps {
  client: {
    id: string;
    name: string;
    industry: string | null;
    status: string;
    lastClose: Date | null;
    _count: {
      transactions: number;
      documents: number;
    };
  };
}

export function ClientCard({ client }: ClientCardProps) {
  return (
    <Link href={`/dashboard/clients/${client.id}`}>
      <Card className="hover:border-accent/30 transition-colors cursor-pointer group">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold text-ink group-hover:text-accent transition-colors">{client.name}</h3>
            <p className="text-xs text-ink-3 mt-0.5">{client.industry ?? "—"}</p>
          </div>
          <StatusBadge status={client.status} />
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-surface rounded-[8px] p-2.5">
            <p className="text-xs text-ink-3">Transactions</p>
            <p className="text-sm font-semibold text-ink">{client._count.transactions}</p>
          </div>
          <div className="bg-surface rounded-[8px] p-2.5">
            <p className="text-xs text-ink-3">Documents</p>
            <p className="text-sm font-semibold text-ink">{client._count.documents}</p>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-ink-3">
          <span>Last close: {client.lastClose ? formatDate(client.lastClose) : "—"}</span>
          <ArrowRight size={14} className="text-ink-3 group-hover:text-accent transition-colors" />
        </div>
      </Card>
    </Link>
  );
}
