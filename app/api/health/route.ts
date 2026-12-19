import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "ping2bell",
    provider: "nebius-token-factory",
    model: process.env.NEBIUS_MODEL || "meta-llama/Llama-3.3-70B-Instruct",
    timestamp: new Date().toISOString(),
  });
}
