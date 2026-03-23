import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/dashboard/TopBar";
import { AICopilotButton } from "@/components/dashboard/AICopilotButton";
import { InvoiceHub } from "@/components/dashboard/InvoiceHub";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";

export default async function InvoicesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Seed invoices if none exist
  const count = await prisma.invoice.count({
    where: { client: { userId: session.user.id } },
  });
  if (count === 0) {
    const { seedMockInvoices } = await import("@/lib/mock-data");
    await seedMockInvoices(session.user.id);
  }

  const invoices = await prisma.invoice.findMany({
    where: { client: { userId: session.user.id } },
    include: { client: { select: { id: true, name: true } } },
    orderBy: { dueDate: "asc" },
  });

  const total = invoices.length;
  const overdue = invoices.filter(i => i.status === "OVERDUE").length;
  const pendingValue = invoices
    .filter(i => !["PAID"].includes(i.status))
    .reduce((s, i) => s + i.amount, 0);

  return (
    <>
      <TopBar
        title="Invoice Hub"
        subtitle={`${total} invoices · ${overdue} overdue · ₹${(pendingValue / 100000).toFixed(1)}L pending`}
        actions={
          <Button size="sm">
            <Plus size={14} className="mr-1.5" /> Add Invoice
          </Button>
        }
      />
      <InvoiceHub invoices={JSON.parse(JSON.stringify(invoices))} />
      <AICopilotButton />
    </>
  );
}
