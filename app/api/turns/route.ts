import { NextResponse } from "next/server";
import { store } from "../../../lib/store";

export async function GET() {
  store.pageVisits += 1;
  return NextResponse.json({
    turns: store.turns.slice(-10).reverse(),
    uniqueSenders: store.uniqueSenders.size,
    pageVisits: store.pageVisits,
  });
}
