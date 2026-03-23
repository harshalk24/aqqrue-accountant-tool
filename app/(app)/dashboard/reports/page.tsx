import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/dashboard/TopBar";
import { AICopilotButton } from "@/components/dashboard/AICopilotButton";
import { ReportsView } from "@/components/dashboard/ReportsView";

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const clients = await prisma.client.findMany({
    where: { userId: session.user.id },
    include: {
      transactions: true,
      journalEntries: true,
      documents: true,
    },
  });

  const reportData = clients.map((c) => {
    const revenue = c.transactions
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = c.transactions
      .filter((t) => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const matched = c.transactions.filter((t) => t.matched).length;
    const total = c.transactions.length;
    const docsReceived = c.documents.filter((d) => d.status === "RECEIVED").length;
    const docsTotal = c.documents.length;
    const entriesDraft = c.journalEntries.filter((e) => e.status === "DRAFT").length;
    const entriesPosted = c.journalEntries.filter((e) => e.status === "POSTED").length;

    return {
      id: c.id,
      name: c.name,
      industry: c.industry,
      status: c.status,
      revenue,
      expenses,
      netIncome: revenue - expenses,
      matchRate: total > 0 ? Math.round((matched / total) * 100) : 0,
      docsReceived,
      docsTotal,
      entriesDraft,
      entriesPosted,
    };
  });

  const totals = {
    revenue: reportData.reduce((s, c) => s + c.revenue, 0),
    expenses: reportData.reduce((s, c) => s + c.expenses, 0),
    netIncome: reportData.reduce((s, c) => s + c.netIncome, 0),
  };

  return (
    <>
      <TopBar title="Reports" subtitle="Practice-wide financial overview" />
      <ReportsView clients={reportData} totals={totals} />
      <AICopilotButton />
    </>
  );
}
