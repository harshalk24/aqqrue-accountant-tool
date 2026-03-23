import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/dashboard/TopBar";
import { AICopilotButton } from "@/components/dashboard/AICopilotButton";
import { MISView } from "@/components/dashboard/MISView";

export default async function MISPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const clients = await prisma.client.findMany({
    where: { userId: session.user.id },
    include: {
      transactions: { orderBy: { date: "desc" } },
      journalEntries: true,
      documents: true,
    },
  });

  // Build MIS data
  const misData = clients.map(c => {
    const rev = c.transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const exp = c.transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

    // Category breakdown
    const byCategory: Record<string, number> = {};
    c.transactions.forEach(t => {
      const cat = t.category || "Uncategorized";
      byCategory[cat] = (byCategory[cat] || 0) + Math.abs(t.amount);
    });

    return {
      id: c.id,
      name: c.name,
      industry: c.industry ?? "Unknown",
      revenue: rev,
      expenses: exp,
      netIncome: rev - exp,
      grossMargin: rev > 0 ? Math.round(((rev - exp) / rev) * 100) : 0,
      matched: c.transactions.filter(t => t.matched).length,
      totalTx: c.transactions.length,
      docsReceived: c.documents.filter(d => d.status === "RECEIVED").length,
      docsTotal: c.documents.length,
      entriesDraft: c.journalEntries.filter(e => e.status === "DRAFT").length,
      categoryBreakdown: byCategory,
    };
  });

  const totals = {
    revenue: misData.reduce((s, c) => s + c.revenue, 0),
    expenses: misData.reduce((s, c) => s + c.expenses, 0),
    netIncome: misData.reduce((s, c) => s + c.netIncome, 0),
    clients: clients.length,
  };

  return (
    <>
      <TopBar
        title="MIS Reports"
        subtitle="Auto-generated management reports — refresh in one click"
      />
      <MISView clients={misData} totals={totals} />
      <AICopilotButton />
    </>
  );
}
