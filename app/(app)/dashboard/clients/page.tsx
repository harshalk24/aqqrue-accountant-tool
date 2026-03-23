import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClientCard } from "@/components/dashboard/ClientCard";
import { TopBar } from "@/components/dashboard/TopBar";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";

export default async function ClientsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const clients = await prisma.client.findMany({
    where: { userId: session.user.id },
    include: {
      _count: { select: { transactions: true, documents: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <TopBar
        title="Clients"
        subtitle={`${clients.length} active client${clients.length !== 1 ? "s" : ""}`}
        actions={
          <Button size="sm">
            <Plus size={15} className="mr-1.5" /> Add client
          </Button>
        }
      />
      {clients.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-ink-3 mb-4">No clients yet. Add your first client to get started.</p>
          <Button>Add client</Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {clients.map(c => (
            <ClientCard key={c.id} client={c} />
          ))}
        </div>
      )}
    </>
  );
}
