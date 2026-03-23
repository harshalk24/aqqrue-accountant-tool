import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/dashboard/TopBar";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default async function ReconcilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const clients = await prisma.client.findMany({
    where: { userId: session.user.id },
    include: {
      transactions: {
        where: { matched: false },
        orderBy: { date: "desc" },
        take: 5,
      },
      _count: {
        select: {
          transactions: true,
        },
      },
    },
  });

  return (
    <>
      <TopBar title="Reconcile" subtitle="Overview of all client reconciliations" />
      <div className="space-y-6">
        {clients.map(c => (
          <Card key={c.id}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-ink">{c.name}</h3>
                <p className="text-xs text-ink-3">{c._count.transactions} total transactions</p>
              </div>
              <Link href={`/dashboard/clients/${c.id}`} className="text-xs text-accent hover:underline">
                View workspace →
              </Link>
            </div>
            {c.transactions.length === 0 ? (
              <div className="flex items-center gap-2 text-accent text-sm">
                <CheckCircle2 size={16} />
                All transactions matched
              </div>
            ) : (
              <div className="space-y-2">
                {c.transactions.slice(0, 3).map(tx => (
                  <div key={tx.id} className="flex items-center justify-between bg-amber-50 rounded-[8px] px-3 py-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle size={14} className="text-amber-500" />
                      <span className="text-xs text-ink-2">{tx.description}</span>
                    </div>
                    <span className="text-xs font-mono">{formatCurrency(tx.amount)}</span>
                  </div>
                ))}
                {c.transactions.length > 3 && (
                  <p className="text-xs text-ink-3 pl-2">+{c.transactions.length - 3} more unmatched</p>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
