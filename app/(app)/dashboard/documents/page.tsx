import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/dashboard/TopBar";
import { AICopilotButton } from "@/components/dashboard/AICopilotButton";
import { DocumentsView } from "@/components/dashboard/DocumentsView";

export default async function DocumentsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const documents = await prisma.document.findMany({
    where: { client: { userId: session.user.id } },
    include: { client: { select: { id: true, name: true } } },
    orderBy: { dueDate: "asc" },
  });

  const total = documents.length;
  const received = documents.filter((d) => d.status === "RECEIVED").length;
  const pending = documents.filter((d) => d.status === "PENDING").length;
  const now = new Date();
  const overdue = documents.filter(
    (d) => d.status === "PENDING" && d.dueDate && new Date(d.dueDate) < now
  ).length;

  return (
    <>
      <TopBar
        title="Documents"
        subtitle={`${pending} pending · ${overdue} overdue`}
      />
      <DocumentsView
        documents={JSON.parse(JSON.stringify(documents))}
        stats={{ total, received, pending, overdue }}
      />
      <AICopilotButton />
    </>
  );
}
