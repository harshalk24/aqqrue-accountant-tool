import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar user={session.user} />
      <main className="flex-1 ml-60 p-12 min-h-screen">
        {children}
      </main>
    </div>
  );
}
