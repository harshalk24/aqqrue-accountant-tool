import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { text, mode } = await req.json();

  const prompt = mode === "bulk"
    ? `You are an accounting assistant. Parse these raw transaction rows into structured journal entries.

       Raw data:
       ${text}

       Return a JSON array of entries. Each entry must have:
       - date (ISO string, use today if not clear: ${new Date().toISOString().split("T")[0]})
       - description (clean description)
       - debit (account name)
       - credit (account name)
       - amount (number, always positive)
       - memo (brief explanation)

       Common rules:
       - Credits to bank/cash = payment going out (debit the expense)
       - Debits to bank/cash = money coming in (credit revenue/liability)
       - Use proper accounting account names

       Return ONLY the JSON array, no other text.`
    : `You are an accounting assistant. Parse this transaction description into a single journal entry.

       Description: "${text}"

       Return a JSON object with:
       - date (ISO string, today: ${new Date().toISOString().split("T")[0]})
       - debit (account name)
       - credit (account name)
       - amount (number, always positive)
       - memo (brief professional memo for the entry)
       - confidence ("high" | "medium" | "low")

       Return ONLY the JSON object, no other text.`;

  const message = await anthropic.messages.create({
    model: "claude-opus-4-5",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") return NextResponse.json({ error: "AI error" }, { status: 500 });

  try {
    const parsed = JSON.parse(content.text);
    return NextResponse.json({ result: parsed });
  } catch {
    return NextResponse.json({ error: "Could not parse AI response", raw: content.text }, { status: 500 });
  }
}
