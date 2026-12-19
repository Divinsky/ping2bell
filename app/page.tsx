"use client";

import { useEffect, useState } from "react";

interface Turn {
  id: string;
  senderHash: string;
  userText: string;
  assistantReply: string;
  model: string;
  latencyMs: number;
  timestamp: string;
}

export default function Home() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [latest, setLatest] = useState<{
    reply: string;
    model: string;
    latencyMs: number;
  } | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [stats, setStats] = useState({ uniqueSenders: 0, pageVisits: 0 });

  const linqNumber = process.env.NEXT_PUBLIC_LINQ_NUMBER || "+15551234567";

  async function loadTurns() {
    const res = await fetch("/api/turns");
    if (res.ok) {
      const data = await res.json();
      setTurns(data.turns || []);
      setStats({
        uniqueSenders: data.uniqueSenders || 0,
        pageVisits: data.pageVisits || 0,
      });
    }
  }

  useEffect(() => {
    loadTurns();
  }, []);

  async function sendToBrain(message: string) {
    if (!message.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/brain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sender: "browser-tester" }),
      });
      const data = await res.json();
      if (res.ok) {
        setLatest({
          reply: data.reply,
          model: data.model,
          latencyMs: data.latencyMs,
        });
        setInput("");
        await loadTurns();
      } else {
        setLatest({
          reply: `Error: ${data.error || "Request failed"}`,
          model: "error",
          latencyMs: 0,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 680, margin: "0 auto", padding: 24 }}>
      <header
        style={{
          borderBottom: "1px solid #262626",
          paddingBottom: 16,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h1 style={{ fontSize: 28, margin: 0 }}>Ping2Bell</h1>
          <span
            style={{
              fontSize: 12,
              padding: "4px 10px",
              borderRadius: 999,
              background: "rgba(245,158,11,0.15)",
              color: "#fcd34d",
              border: "1px solid rgba(245,158,11,0.3)",
            }}
          >
            Linq + Nebius + Shelled AI
          </span>
        </div>
        <p style={{ color: "#a3a3a3", fontSize: 14, lineHeight: 1.5 }}>
          Text one message when you lose something while traveling. Ping2Bell
          files venue &amp; rideshare reports, queues an AI voice follow-up
          call, and arranges a $45 Zoox/Waymo drop-off to your hotel bell desk.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            onClick={() => sendToBrain("START")}
            disabled={loading}
            style={{
              padding: "10px 16px",
              borderRadius: 8,
              background: "#f59e0b",
              color: "#000",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
            }}
          >
            START (Test in Browser)
          </button>
          <a
            href={`sms:${linqNumber}&body=START`}
            style={{
              padding: "10px 16px",
              borderRadius: 8,
              background: "#262626",
              color: "#f5f5f5",
              textDecoration: "none",
              fontSize: 14,
              border: "1px solid #404040",
            }}
          >
            Text {linqNumber} in iMessage
          </a>
        </div>
      </header>

      <section
        style={{
          background: "#171717",
          padding: 16,
          borderRadius: 12,
          border: "1px solid #262626",
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 14, color: "#d4d4d4", marginTop: 0 }}>
          Live Browser Tester (/api/brain)
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendToBrain(input);
          }}
          style={{ display: "flex", gap: 8 }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. Left my wallet in a Zoox near Bellagio, staying at Aria"
            style={{
              flex: 1,
              background: "#0a0a0a",
              color: "#f5f5f5",
              border: "1px solid #404040",
              borderRadius: 8,
              padding: "10px 12px",
              fontSize: 14,
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "10px 16px",
              borderRadius: 8,
              background: "#fff",
              color: "#000",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
            }}
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </form>

        {latest && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 8,
              background: "#0a0a0a",
              border: "1px solid #262626",
            }}
          >
            <p style={{ margin: "0 0 8px 0", fontSize: 14 }}>{latest.reply}</p>
            <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#a3a3a3" }}>
              <span>
                Model: <strong style={{ color: "#fcd34d" }}>{latest.model}</strong>
              </span>
              <span>
                Response time:{" "}
                <strong style={{ color: "#34d399" }}>{latest.latencyMs} ms</strong>
              </span>
            </div>
          </div>
        )}
      </section>

      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
            color: "#a3a3a3",
            marginBottom: 12,
          }}
        >
          <strong style={{ fontSize: 14, color: "#d4d4d4" }}>
            Recent Redacted Turns (/api/turns)
          </strong>
          <div style={{ display: "flex", gap: 16 }}>
            <span>Unique Senders: {stats.uniqueSenders}</span>
            <span>Page Visits: {stats.pageVisits}</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {turns.slice(0, 5).map((t) => (
            <div
              key={t.id}
              style={{
                padding: 12,
                borderRadius: 8,
                background: "#171717",
                border: "1px solid #262626",
                fontSize: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#737373",
                  marginBottom: 4,
                }}
              >
                <span>{t.senderHash}</span>
                <span>
                  {t.model} · {t.latencyMs} ms
                </span>
              </div>
              <p style={{ margin: "4px 0", color: "#e5e5e5" }}>
                <strong>User:</strong> {t.userText}
              </p>
              <p style={{ margin: "4px 0", color: "#a3a3a3" }}>
                <strong>Ping2Bell:</strong> {t.assistantReply}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
