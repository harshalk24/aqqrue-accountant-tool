import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClientWorkspace } from "@/components/dashboard/ClientWorkspace";

export default async function ClientPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const client = await prisma.client.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: {
      transactions: { orderBy: { date: "desc" } },
      journalEntries: { orderBy: { date: "desc" } },
      documents: { orderBy: { dueDate: "asc" } },
    },
  });

  if (!client) notFound();

  return <ClientWorkspace client={JSON.parse(JSON.stringify(client))} />;
}
