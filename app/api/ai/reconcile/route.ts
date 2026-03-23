import { anthropic, SYSTEM_PROMPT } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { clientId } = await req.json();

  const transactions = await prisma.transaction.findMany({
    where: { clientId, matched: false },
    take: 20,
  });

  if (transactions.length === 0) {
    return NextResponse.json({ message: "All transactions are already matched." });
  }

  const txList = transactions.map(t =>
    `- ${t.date.toISOString().split("T")[0]}: ${t.description} | Amount: $${t.amount} | Account: ${t.account}`
  ).join("\n");

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{
      role: "user",
      content: `Review these unmatched transactions and suggest appropriate categorizations and matches:\n\n${txList}\n\nFor each transaction, suggest: 1) The likely category, 2) Whether it should be matched and why, 3) Any concerns or flags.`,
    }],
  });

  return NextResponse.json({
    suggestions: message.content[0].type === "text" ? message.content[0].text : "",
    transactionCount: transactions.length,
  });
}
