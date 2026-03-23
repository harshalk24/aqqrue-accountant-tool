import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopBar } from "@/components/dashboard/TopBar";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { AICopilotButton } from "@/components/dashboard/AICopilotButton";
import { formatDate } from "@/lib/utils";
import { Users, Calendar, AlertCircle, FileText } from "lucide-react";

async function getDashboardData(userId: string) {
  const [clients, exceptions, pendingDocs] = await Promise.all([
    prisma.client.findMany({
      where: { userId },
      include: {
        _count: { select: { transactions: true, documents: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.count({
      where: {
        client: { userId },
        matched: false,
      },
    }),
    prisma.document.count({
      where: {
        client: { userId },
        status: "PENDING",
      },
    }),
  ]);

  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const closingThisWeek = clients.filter(c => {
    if (!c.closeDay) return false;
    const closeDate = new Date(now.getFullYear(), now.getMonth(), c.closeDay);
    return closeDate >= now && closeDate <= weekFromNow;
  });

  return { clients, exceptions, pendingDocs, closingThisWeek };
}

const activityFeed = [
  { text: "Matched 47 transactions for Meridian Partners", time: "2 hours ago", type: "reconcile" },
  { text: "Drafted 3 journal entries for Clearfield Advisory", time: "4 hours ago", type: "journal" },
  { text: "Sent document reminder to Vertex Manufacturing", time: "Yesterday", type: "doc" },
  { text: "Reconciliation complete for Clearfield Advisory", time: "Yesterday", type: "reconcile" },
  { text: "Flagged 2 exceptions for Vertex Manufacturing Co.", time: "2 days ago", type: "alert" },
];

function getClientCloseStatus(name: string): string {
  if (name.includes("Meridian")) return "In Progress";
  if (name.includes("Clearfield")) return "Ready for review";
  if (name.includes("Vertex")) return "Needs attention";
  return "In Progress";
}

function getClientProgress(name: string): number {
  if (name.includes("Meridian")) return 65;
  if (name.includes("Clearfield")) return 95;
  if (name.includes("Vertex")) return 30;
  return 50;
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { clients, exceptions, pendingDocs, closingThisWeek } = await getDashboardData(session.user.id);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  const stats = [
    { label: "Active clients", value: clients.filter(c => c.status === "ACTIVE").length, icon: Users, color: "text-accent" },
    { label: "Closing this week", value: closingThisWeek.length, icon: Calendar, color: "text-blue-500" },
    { label: "Open exceptions", value: exceptions, icon: AlertCircle, color: "text-amber-500" },
    { label: "Docs pending", value: pendingDocs, icon: FileText, color: "text-ink-2" },
  ];

  return (
    <>
      <TopBar
        title={`${greeting}, ${session.user.name?.split(" ")[0] ?? "there"}`}
        subtitle={new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-ink-3 font-mono">{s.label.toUpperCase()}</p>
              <s.icon size={16} className={s.color} />
            </div>
            <p className="text-3xl font-display text-ink">{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Two-column grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming closes */}
        <Card>
          <h2 className="font-semibold text-ink mb-5">Upcoming closes</h2>
          <div className="space-y-4">
            {clients.slice(0, 4).map((c) => {
              const status = getClientCloseStatus(c.name);
              const progress = getClientProgress(c.name);
              return (
                <div key={c.id} className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-ink truncate">{c.name}</p>
                      <StatusBadge status={status} />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-surface-2 rounded-full h-1.5">
                        <div
                          className="bg-accent h-1.5 rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-ink-3">{progress}%</span>
                    </div>
                    {c.closeDay && (
                      <p className="text-xs text-ink-3 mt-0.5">
                        Close: {new Date(new Date().getFullYear(), new Date().getMonth(), c.closeDay).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* AI activity feed */}
        <Card>
          <h2 className="font-semibold text-ink mb-5">Recent AI activity</h2>
          <div className="space-y-3">
            {activityFeed.map((a, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink-2 leading-snug">{a.text}</p>
                  <p className="text-xs text-ink-3 mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <AICopilotButton />
    </>
  );
}
