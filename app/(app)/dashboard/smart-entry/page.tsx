import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/dashboard/TopBar";
import { AICopilotButton } from "@/components/dashboard/AICopilotButton";
import { SmartEntryView } from "@/components/dashboard/SmartEntryView";

export default async function SmartEntryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const clients = await prisma.client.findMany({
    where: { userId: session.user.id },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <TopBar
        title="Smart Entry"
        subtitle="Describe transactions in plain English — Aqqrue does the rest"
      />
      <SmartEntryView clients={clients} />
      <AICopilotButton />
    </>
  );
}
