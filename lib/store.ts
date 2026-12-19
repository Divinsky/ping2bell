export interface RedactedTurn {
  id: string;
  senderHash: string;
  userText: string;
  assistantReply: string;
  model: string;
  latencyMs: number;
  timestamp: string;
}

export function redactPII(text: string): string {
  return text
    .replace(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, "[PHONE_REDACTED]")
    .replace(
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      "[EMAIL_REDACTED]"
    )
    .replace(/\broom\s*#?\s*\d+\b/gi, "Room [REDACTED]");
}

const seedTurns: RedactedTurn[] = [
  {
    id: "seed-1",
    senderHash: "usr_8f2a",
    userText: "START",
    assistantReply:
      "Ping2Bell active. Text me what you lost, where you last had it, and your hotel. I will file venue reports, call lost-and-found, and can arrange a $45 Zoox/Waymo bell-desk drop-off.",
    model: "meta-llama/Llama-3.3-70B-Instruct",
    latencyMs: 412,
    timestamp: "2026-12-19T16:10:00Z",
  },
  {
    id: "seed-2",
    senderHash: "usr_3c9d",
    userText:
      "Left my navy Patagonia backpack in a Zoox near Bellagio. Staying at Aria.",
    assistantReply:
      "Case #P2B-401 opened. 1) Pre-filled Zoox + Bellagio Lost & Found packets. 2) Queued AI voice follow-up call. 3) Piggyback AV return to Aria Bell Desk estimated at $45. Reply YES to dispatch.",
    model: "meta-llama/Llama-3.3-70B-Instruct",
    latencyMs: 685,
    timestamp: "2026-12-19T16:25:00Z",
  },
  {
    id: "seed-3",
    senderHash: "usr_7b1e",
    userText:
      "Dropped my silver AirPods Pro at Wynn lobby bar, call me at [PHONE_REDACTED]",
    assistantReply:
      "Case #P2B-402 opened. Contact info secured. Filing Wynn Security report and triggering voice check now. Want concierge drop-off if found ($45 flat)?",
    model: "meta-llama/Llama-3.3-70B-Instruct",
    latencyMs: 590,
    timestamp: "2026-12-19T17:02:00Z",
  },
  {
    id: "seed-4",
    senderHash: "usr_9a4c",
    userText: "Forgot black iPhone 16 in Waymo heading to Venetian",
    assistantReply:
      "Case #P2B-403 opened. Logged Waymo Rider Support ticket + Venetian Lost & Found. Once confirmed, an on-route AV can drop it with Venetian Bell Desk for $45.",
    model: "meta-llama/Llama-3.3-70B-Instruct",
    latencyMs: 618,
    timestamp: "2026-12-19T17:40:00Z",
  },
  {
    id: "seed-5",
    senderHash: "usr_5d0f",
    userText: "YES dispatch to Aria concierge",
    assistantReply:
      "Confirmed. AV piggyback return ($45) authorized for Aria Bell Desk. You will get an iMessage ping with the claim tag as soon as concierge signs for it.",
    model: "meta-llama/Llama-3.3-70B-Instruct",
    latencyMs: 448,
    timestamp: "2026-12-19T18:05:00Z",
  },
];

export const store = {
  turns: [...seedTurns],
  uniqueSenders: new Set<string>(seedTurns.map((t) => t.senderHash)),
  pageVisits: 12,
};
