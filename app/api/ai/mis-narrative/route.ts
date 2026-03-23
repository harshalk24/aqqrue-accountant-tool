import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { clients, totals, period } = await req.json();

  const clientSummaries = clients.map((c: { name: string; industry: string; revenue: number; expenses: number; netIncome: number; matched: number; totalTx: number }) =>
    `${c.name} (${c.industry}): Revenue ₹${(c.revenue/100000).toFixed(1)}L, Expenses ₹${(c.expenses/100000).toFixed(1)}L, Net ₹${(c.netIncome/100000).toFixed(1)}L, Recon ${Math.round(c.matched/Math.max(c.totalTx,1)*100)}%`
  ).join("\n");

  const prompt = `You are an experienced CA firm partner. Write a professional MIS commentary for ${period || "March 2025"}.

Practice data:
Total Revenue: ₹${(totals.revenue/100000).toFixed(1)}L
Total Expenses: ₹${(totals.expenses/100000).toFixed(1)}L
Net Income: ₹${(totals.netIncome/100000).toFixed(1)}L
Active Clients: ${totals.clients}

Client breakdown:
${clientSummaries}

Write a 4-section MIS commentary:
1. **Executive Summary** (2-3 sentences, key highlights)
2. **Revenue Analysis** (observations on revenue across clients)
3. **Expense Review** (key expense drivers and concerns)
4. **Operational Metrics** (reconciliation status, pending items, close progress)

Use professional CA language. Be specific with numbers. Format with markdown headers. Keep it concise but insightful.`;

  const message = await anthropic.messages.create({
    model: "claude-opus-4-5",
    max_tokens: 1200,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") return NextResponse.json({ error: "AI error" }, { status: 500 });

  return NextResponse.json({ narrative: content.text });
}
