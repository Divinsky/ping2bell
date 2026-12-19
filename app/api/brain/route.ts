import { NextRequest, NextResponse } from "next/server";
import { redactPII, store } from "../../../lib/store";

const SYSTEM_PROMPT = `You are Ping2Bell, a text-first city-wide lost-and-found recovery agent for travelers.
Keep replies concise, calm, and iMessage-friendly (under 60 words).
When a traveler reports a lost item:
1. Extract the item, last-known venue/rideshare, and their hotel if mentioned.
2. Confirm you are auto-filling the venue/rideshare lost-and-found form and queueing an AI voice follow-up call (always identifying as an AI assistant).
3. Offer the $45 Zoox/Waymo piggyback drop-off to their hotel bell desk/concierge if it is on route.
If the user texts START, welcome them and ask what they lost, where, and what hotel they are at.`;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const rawMessage = String(body.message || body.text || "").trim();
  const senderId = String(body.sender || "web_tester");

  if (!rawMessage) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const model = process.env.NEBIUS_MODEL || "meta-llama/Llama-3.3-70B-Instruct";
  const apiKey = process.env.NEBIUS_API_KEY;
  const startedAt = Date.now();

  if (!apiKey) {
    return NextResponse.json(
      { error: "NEBIUS_API_KEY is not configured" },
      { status: 500 }
    );
  }

  const nebiusRes = await fetch(
    "https://api.studio.nebius.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: rawMessage },
        ],
        temperature: 0.3,
        max_tokens: 180,
      }),
    }
  );

  const latencyMs = Date.now() - startedAt;

  if (!nebiusRes.ok) {
    const errText = await nebiusRes.text();
    return NextResponse.json(
      { error: "Nebius Token Factory request failed", details: errText },
      { status: 502 }
    );
  }

  const data = await nebiusRes.json();
  const reply =
    data.choices?.[0]?.message?.content?.trim() ||
    "I received your message. What item did you lose and where?";

  const senderHash = `usr_${Buffer.from(senderId).toString("hex").slice(0, 6)}`;
  store.uniqueSenders.add(senderHash);

  store.turns.push({
    id: `turn-${Date.now()}`,
    senderHash,
    userText: redactPII(rawMessage),
    assistantReply: redactPII(reply),
    model,
    latencyMs,
    timestamp: new Date().toISOString(),
  });

  return NextResponse.json({
    reply,
    model,
    latencyMs,
    usage: data.usage || null,
    uniqueSenders: store.uniqueSenders.size,
  });
}
