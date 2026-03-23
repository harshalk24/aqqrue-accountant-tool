import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/dashboard/TopBar";
import { AICopilotButton } from "@/components/dashboard/AICopilotButton";
import { JournalEntriesList } from "@/components/dashboard/JournalEntriesList";

export default async function JournalPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const entries = await prisma.journalEntry.findMany({
    where: { client: { userId: session.user.id } },
    include: { client: { select: { id: true, name: true } } },
    orderBy: { date: "desc" },
  });

  const draft = entries.filter((e) => e.status === "DRAFT").length;
  const posted = entries.filter((e) => e.status === "POSTED").length;

  return (
    <>
      <TopBar
        title="Journal Entries"
        subtitle={`${entries.length} total · ${draft} draft · ${posted} posted`}
      />
      <JournalEntriesList entries={JSON.parse(JSON.stringify(entries))} />
      <AICopilotButton />
    </>
  );
}
