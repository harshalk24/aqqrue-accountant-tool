import { anthropic, SYSTEM_PROMPT } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { clientId, description } = await req.json();

  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      transactions: { take: 10, orderBy: { date: "desc" } },
    },
  });

  if (!client) return NextResponse.json({ error: "Client not found" }, { status: 404 });

  const context = description
    ? `Draft a journal entry for: ${description}`
    : `Review recent transactions for ${client.name} (${client.industry}) and draft the most appropriate adjusting journal entry for month-end close.`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{
      role: "user",
      content: `${context}\n\nRecent transactions:\n${client.transactions.map(t => `${t.description}: $${t.amount}`).join("\n")}\n\nRespond with JSON: { "debit": "account name", "credit": "account name", "amount": number, "memo": "description", "reasoning": "explanation" }`,
    }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "{}";
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const entry = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    return NextResponse.json(entry);
  } catch {
    return NextResponse.json({ error: "Failed to parse AI response", raw: text });
  }
}
